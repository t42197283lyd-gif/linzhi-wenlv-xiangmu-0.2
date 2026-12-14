import registry from "./vision_registry.json";
const json=(data,status=200)=>Response.json(data,{status});
export default {
 async fetch(request,env){
  const u=new URL(request.url);
  if(u.pathname==="/api/vision/registry"&&request.method==="GET")return json({ok:true,physical_map_ref:registry.physical_map_ref,custom_samples:registry.custom_samples||[],stats:registry.stats||{},recent_logs:[]});
  if(u.pathname==="/api/vision/log"&&request.method==="POST")return json({ok:true,persisted:false});
  if(u.pathname==="/api/vision/sample")return json({ok:false,error:"云端暂未配置样本存储，实物识别仍可使用内置基准。"},503);
  if(u.pathname==="/api/weather"){
   const lat=Number(u.searchParams.get("lat")||29.649),lon=Number(u.searchParams.get("lon")||94.362);
   if(!Number.isFinite(lat)||!Number.isFinite(lon)||Math.abs(lat)>90||Math.abs(lon)>180)return json({ok:false},400);
   const endpoint=new URL("https://api.open-meteo.com/v1/forecast");
   endpoint.search=new URLSearchParams({latitude:String(lat),longitude:String(lon),current:"temperature_2m,relative_humidity_2m,apparent_temperature,is_day,weather_code,wind_speed_10m",timezone:"Asia/Shanghai"});
   try{
    const response=await fetch(endpoint,{signal:AbortSignal.timeout(8000),cf:{cacheTtl:600,cacheEverything:true}});
    if(!response.ok)throw Error("weather upstream");
    const {current:c}=await response.json();
    return json({ok:true,source:"live",temp:c.temperature_2m,apparent:c.apparent_temperature,humidity:c.relative_humidity_2m,wind:c.wind_speed_10m,code:c.weather_code,isDay:c.is_day,observedAt:c.time});
   }catch{return json({ok:false,error:"weather unavailable"},502)}
  }
  if(u.pathname.startsWith("/api/"))return json({ok:false,error:"Not found"},404);
  if(u.pathname.startsWith("/media/"))return new Response("Video not configured",{status:404});
  return env.ASSETS.fetch(request);
 }
};
