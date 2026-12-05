const slots = ['5 10 * * *', '40 10 * * *', '15 11 * * *', '50 11 * * *', '25 12 * * *', '0 13 * * *'];
async function dispatch(slot, scheduledTime, env) {
    await Promise.all(['blue','white','gray'].map(async color => {
      const number = slot + (color === 'gray' ? 1 : 4);
      const response = await fetch(`https://api.github.com/repos/Angus061855/media_thread_${color}/actions/workflows/post_${number}.yml/dispatches`, {
        method:'POST', headers:{Authorization:`Bearer ${env.GITHUB_DISPATCH_TOKEN}`,'User-Agent':'as-threads-scheduler',Accept:'application/vnd.github+json','Content-Type':'application/json'},
        body:JSON.stringify({ref:'main',inputs:{scheduled_time:new Date(scheduledTime).toISOString()}})
      });
      if (response.status !== 204) throw new Error(`${color} ${number}: dispatch HTTP ${response.status}`);
      console.log(`Dispatched ${color} ${number} at ${new Date().toISOString()}`);
    }));
}
export default {
  async fetch(request, env) { if (new URL(request.url).pathname !== '/') return new Response('Not found',{status:404}); return Response.json({enabled:env.ENABLED === 'true',service:'threads-evening-dispatch',times:['18:05','18:40','19:15','19:50','20:25','21:00'],timezone:'Asia/Taipei'}); },
  async scheduled(event, env) {
    if (env.ENABLED !== 'true') return;
    const time = new Date(event.scheduledTime);
    const slot = slots.indexOf(`${time.getUTCMinutes()} ${time.getUTCHours()} * * *`);
    if (slot < 0) return;
    if (Date.now() - event.scheduledTime > 300000) throw new Error('Dispatch delayed over five minutes');
    await dispatch(slot, event.scheduledTime, env);
  }
};
