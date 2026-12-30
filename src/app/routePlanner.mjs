// Coordinates are [longitude, latitude]. Distances in km, energy in kWh.
const RAD=Math.PI/180, R=6371;
export function haversine(a,b) {
  const dlat=(b[1]-a[1])*RAD,dlon=(b[0]-a[0])*RAD;
  const h=Math.sin(dlat/2)**2+Math.cos(a[1]*RAD)*Math.cos(b[1]*RAD)*Math.sin(dlon/2)**2;
  return 2*R*Math.asin(Math.min(1,Math.sqrt(h)));
}
export function routeCandidates(route,stations,maxOffset=5) {
  const c=route.coordinates;
  const segments=[];let measured=0;
  for(let i=1;i<c.length;i++){
    const a=c[i-1],b=c[i],len=haversine(a,b);
    if(len>0){segments.push({a,b,len,start:measured});measured+=len}
  }
  if(!measured||!Number.isFinite(route.distance))return [];
  const scale=route.distance/measured, results=[];
  for(const station of stations){
    if(station.access==="private"||station.access==="no")continue;
    let best=null;
    for(const seg of segments){
      const {a,b,len,start}=seg;
      // Fast bbox rejection; projection in local tangent plane.
      if(station.lat<Math.min(a[1],b[1])-maxOffset/100 || station.lat>Math.max(a[1],b[1])+maxOffset/100 || station.lon<Math.min(a[0],b[0])-maxOffset/95 || station.lon>Math.max(a[0],b[0])+maxOffset/95)continue;
      const cos=Math.cos((a[1]+b[1])/2*RAD);
      const x=(b[0]-a[0])*cos,y=b[1]-a[1],u=(station.lon-a[0])*cos,v=station.lat-a[1];
      const t=Math.max(0,Math.min(1,(x*u+y*v)/(x*x+y*y)));
      const near=[a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])];
      const offset=haversine(near,[station.lon,station.lat]);
      if(!best||offset<best.offset)best={offset,km:(start+t*len)*scale};
    }
    if(best&&best.offset<=maxOffset)results.push({...station,...best});
  }
  return results.sort((a,b)=>a.km-b.km);
}
// Greedy furthest-reachable candidate, with reserve and a conservative detour estimate.
// Candidate status, true road detour, connector and power still require verification.
export function planRoute(route,candidates,input) {
  const {capacity,consumption,start,reserve,target,power,rate}=input;
  if(![capacity,consumption,start,reserve,target,power,rate].every(Number.isFinite)||
    capacity<2||capacity>150||consumption<2||consumption>35||start<5||start>100||
    reserve<5||reserve>40||start<reserve||target<=reserve||target>100||power<.3||power>350||rate<0||rate>100)
    throw Error("Check vehicle settings. Start must be at least the reserve; target must be above reserve.");
  if(!Number.isFinite(route.distance)||route.distance<=0)throw Error("Route distance is invalid.");
  const usage=consumption/100,buffer=capacity*reserve/100;
  let position=0,energy=capacity*start/100,charged=0,minutes=0,cost=0,detourKm=0;
  const stops=[], used=new Set();
  // Account for a 1.5x straight-line detour each way. It is an estimate, not actual routing.
  const extra=s=>s.offset*1.5;
  while(route.distance-position>(energy-buffer)/usage+1e-7){
    const reachable=candidates.filter(s=>s.km<route.distance-0.01&&s.km>=position-0.001&&!used.has(s.id)&&
      energy-((Math.max(0,s.km-position)+extra(s))*usage)>=buffer-1e-7);
    // Use farther stops first; tie-break on lower detour and public access.
    reachable.sort((a,b)=>b.km-a.km||a.offset-b.offset);
    const station=reachable.find(s=>capacity*target/100-extra(s)*usage>buffer+1e-6);
    if(!station||stops.length>=50)return {complete:false,stops,position,reachableKm:Math.min(route.distance,position+Math.max(0,(energy-buffer)/usage)),minutes,cost,charged,detourKm};
    const oneWay=extra(station);
    const arrived=energy-((Math.max(0,station.km-position)+oneWay)*usage);
    const needed=buffer+(route.distance-station.km+oneWay)*usage;
    const depart=Math.max(arrived,Math.min(capacity*target/100,needed));
    const added=Math.max(0,depart-arrived),supplied=added/0.9;
    if(depart-oneWay*usage<=buffer+1e-7&&station.km<=position+0.001) return {complete:false,stops,position,reachableKm:position,minutes,cost,charged,detourKm};
    stops.push({...station,arrive:arrived/capacity*100,depart:depart/capacity*100,kwh:added,minutes:supplied/power*60,cost:supplied*rate});
    used.add(station.id);charged+=added;minutes+=supplied/power*60;cost+=supplied*rate;detourKm+=2*oneWay;
    position=station.km;energy=depart-oneWay*usage;
  }
  const arrival=(energy-(route.distance-position)*usage)/capacity*100;
  return {complete:true,stops,arrival,minutes,cost,charged,detourKm};
}

// Compare feasible charging itineraries on one road route. All cost and power values
// are user assumptions, not network tariffs or availability. A 5 minute stop overhead
// and 30 km/h estimated detour speed are used for the time comparison.
export const priorities=[{id:"stops",label:"Fewest stops"},{id:"time",label:"Fastest estimate"},{id:"cost",label:"Lowest estimated cost"}];
function score(p,priority){
 const time=p.minutes+p.detourKm/30*60+p.stops.length*5;
 return priority==="time"?[time,p.cost,p.stops.length]:priority==="cost"?[p.cost,time,p.stops.length]:[p.stops.length,time,p.cost];
}
function better(a,b,priority){if(!b)return true;const x=score(a,priority),y=score(b,priority);for(let i=0;i<x.length;i++){if(Math.abs(x[i]-y[i])>1e-7)return x[i]<y[i]}return false}
export function compareRoutes(route,candidates,input){
 // Existing planner also validates input and yields a clearly labelled partial path.
 const fallback=planRoute(route,candidates,input);
 const {capacity,consumption,start,reserve,target,power,rate}=input;
 const usage=consumption/100,buffer=capacity*reserve/100,cap=capacity*target/100;
 const ordered=candidates.filter(s=>Number.isFinite(s.km)&&Number.isFinite(s.offset)&&s.offset>=0&&s.km>=0&&s.km<route.distance-.01&&s.access!=="private"&&s.access!=="no").sort((a,b)=>a.km-b.km);
 const result={};
 for(const {id} of priorities){
  const origin={position:0,energy:capacity*start/100,stops:[],minutes:0,cost:0,charged:0,detourKm:0};
  const bestAt=[origin];let best=null;
  // Every reached candidate charges to the requested target (or just enough to
  // finish). Its departure energy is therefore fixed; the best prefix dominates.
  for(const station of ordered){
   const oneWay=1.5*station.offset;
   const desired=Math.min(cap,buffer+(route.distance-station.km+oneWay)*usage);
   if(desired-oneWay*usage<=buffer+1e-7)continue;
   let next=null;
   for(const prev of bestAt){
    if((prev!==origin&&station.km<=prev.position+.001)||prev.stops.length>=50)continue;
    const arrived=prev.energy-(Math.max(0,station.km-prev.position)+oneWay)*usage;
    if(arrived<buffer-1e-7||desired<=arrived+1e-7)continue;
    const added=desired-arrived,supplied=added/.9;
    const p={position:station.km,energy:desired-oneWay*usage,stops:[...prev.stops,{...station,arrive:arrived/capacity*100,depart:desired/capacity*100,kwh:added,minutes:supplied/power*60,cost:supplied*rate}],minutes:prev.minutes+supplied/power*60,cost:prev.cost+supplied*rate,charged:prev.charged+added,detourKm:prev.detourKm+2*oneWay};
    if(better(p,next,id))next=p;
   }
   if(next)bestAt.push(next);
  }
  for(const prev of bestAt){
    const arrival=prev.energy-(route.distance-prev.position)*usage;
    if(arrival<buffer-1e-7)continue;
    const complete={...prev,complete:true,arrival:arrival/capacity*100};
    if(better(complete,best,id))best=complete;
  }
  const plan=fallback.complete&&better(fallback,best,id)?fallback:(best||fallback);
  result[id]={...plan,priority:id,extraMinutes:plan.minutes+plan.detourKm/30*60+plan.stops.length*5,totalMinutes:(Number.isFinite(route.duration)?route.duration*60:route.distance/50*60)+plan.minutes+plan.detourKm/30*60+plan.stops.length*5};
 }
 return result;
}
