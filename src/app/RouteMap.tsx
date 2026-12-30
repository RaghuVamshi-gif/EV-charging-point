import { useEffect, useMemo, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { ArrowLeft, MapPin, Navigation2, Zap, AlertTriangle, ExternalLink, Heart } from "lucide-react";
import routes from "./map-data/routes.json";
import {googleMapsURL} from "./mapLinks.mjs";
import stationData from "./map-data/stations.json";
import { routeCandidates, compareRoutes, priorities } from "./routePlanner.mjs";
import { defaults } from "./tripPlanner.mjs";
import {cityPoints,endpoint,requestRoadRoute,requestRouteStations,combineStations} from "./customRoutes.mjs";

const keys=["capacity","consumption","start","reserve","target","power","rate"] as const;
type Key=typeof keys[number];
const labels:Record<Key,string>={capacity:"Battery (kWh)",consumption:"Consumption (kWh/100 km)",start:"Start charge (%)",reserve:"Reserve (%)",target:"Charge target (%)",power:"Assumed power (kW)",rate:"Assumed tariff (₹/kWh)"};
const initial=Object.fromEntries(keys.map(k=>[k,String(defaults[k])])) as Record<Key,string>;
const fmt=(n:number)=>n.toFixed(1);
function RoadMap({route,candidates,chosen}:{route:any;candidates:any[];chosen:any[]}) {
  const root=useRef<HTMLDivElement|null>(null);
  const map=useRef<L.Map|null>(null);
  const layer=useRef<L.LayerGroup|null>(null);
  const [tilesFailed,setTilesFailed]=useState(false);
  useEffect(()=>{
    if(!root.current)return;
    const m=L.map(root.current,{scrollWheelZoom:false,attributionControl:true,zoomAnimation:false,fadeAnimation:false,markerZoomAnimation:false}).setView([14.5,77.5],6);
    const tiles=L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png",{maxZoom:19,attribution:'&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap contributors</a>'});
    tiles.on("tileerror",()=>setTilesFailed(true)); tiles.on("tileload",()=>setTilesFailed(false));tiles.addTo(m);
    map.current=m;layer.current=L.layerGroup().addTo(m);
    let alive=true;const observer=new ResizeObserver(()=>{if(alive&&map.current===m)m.invalidateSize({animate:false})});observer.observe(root.current);
    return()=>{alive=false;observer.disconnect();m.stop();m.remove();map.current=null;layer.current=null};
  },[]);
  useEffect(()=>{
    const m=map.current,g=layer.current;if(!m||!g)return;
    m.stop();g.clearLayers();
    const line=L.polyline(route.coordinates.map(([lon,lat]:number[])=>[lat,lon]),{color:"#00D997",weight:5,opacity:.9}).addTo(g);
    const selected=new Set(chosen.map(s=>s.id));
    for(const s of candidates){
      const picked=selected.has(s.id);
      const marker=L.circleMarker([s.lat,s.lon],{radius:picked?8:5,color:picked?"#07130e":"#2260b6",fillColor:picked?"#00e09a":"#6fb4ff",fillOpacity:.95,weight:2}).addTo(g);
      const popup=document.createElement("div");const title=document.createElement("strong");title.textContent=s.name;popup.append(title);
      const line=document.createElement("p");line.textContent="Route km "+fmt(s.km)+" · "+fmt(s.offset)+" km straight-line offset";popup.append(line);
      const status=document.createElement("p");status.textContent="Availability and connector compatibility unverified";popup.append(status);marker.bindPopup(popup);
    }
    const pts=route.coordinates;
    for(const [point,label] of [[pts[0],"Start"],[pts[pts.length-1],"Destination"]] as const) L.circleMarker([point[1],point[0]],{radius:7,color:"#fff",fillColor:"#ffb84c",fillOpacity:1,weight:2}).bindTooltip(label,{permanent:true,direction:"top"}).addTo(g);
    m.fitBounds(line.getBounds(),{padding:[28,28],animate:false});
  },[route,candidates,chosen]);
  return <div className="relative">
    <div ref={root} aria-label="Interactive road map" className="rounded-2xl w-full h-[300px] md:h-[380px] z-0" style={{background:"#152237"}}/>
    {tilesFailed&&<p className="mt-1 text-[11px] text-amber-300">Basemap temporarily unavailable. Route and station overlays remain visible.</p>}
    <div className="mt-2 text-[11px] text-slate-400 flex flex-wrap gap-3"><span className="text-emerald-300">● Suggested stop</span><span className="text-blue-300">● Mapped candidate</span><span className="text-amber-300">● Route endpoint</span></div>
  </div>;
}
export default function RouteMap({back,planner,vehicle,favorites,onFavorite,onSaveTrip}:{back:()=>void;planner:()=>void;vehicle?:any;favorites:any[];onFavorite:(station:any)=>void;onSaveTrip:(trip:any)=>void}){
  const [routeId,setRouteId]=useState(routes[0].id);
 const [priority,setPriority]=useState<"stops"|"time"|"cost">("stops");
  const [custom,setCustom]=useState<any>(null),[extraStations,setExtraStations]=useState<any[]>([]);
  const [startId,setStartId]=useState("bengaluru"),[endId,setEndId]=useState("chennai");
  const [startLat,setStartLat]=useState(""),[startLon,setStartLon]=useState(""),[endLat,setEndLat]=useState(""),[endLon,setEndLon]=useState("");
  const [busy,setBusy]=useState(false),[routeError,setRouteError]=useState(""),[stationNotice,setStationNotice]=useState("");
  const [lookedUp,setLookedUp]=useState(false);
  const activeRequest=useRef<AbortController|null>(null);
  useEffect(()=>()=>activeRequest.current?.abort(),[]);
  useEffect(()=>{setCustom(null);setExtraStations([]);setLookedUp(false);setStationNotice("");setRouteError("");setSaved(false)},[startId,endId,startLat,startLon,endLat,endLon]);
  const loadCustom=async(e:React.FormEvent)=>{
    e.preventDefault();if(busy)return;
    try{
     const start=endpoint(startId,startLat,startLon),end=endpoint(endId,endLat,endLon);
     activeRequest.current?.abort();const controller=new AbortController();activeRequest.current=controller;
     setBusy(true);setCustom(null);setExtraStations([]);setRouteError("");setStationNotice("");setLookedUp(false);setSaved(false);
     const timer=setTimeout(()=>controller.abort(),25000);
     try{const route=await requestRoadRoute(start,end,controller.signal);setCustom(route);setExtraStations([]);setStationNotice("Using the included charger snapshot. Search additional mapped chargers for this corridor.");}
     finally{clearTimeout(timer)}
    }catch(e){setRouteError(e instanceof Error&&e.name!=="AbortError"?e.message:"Route lookup timed out. Try again or choose a saved sample route.")}
    finally{setBusy(false)}
  };
  const loadStations=async()=>{
    if(!custom||busy||lookedUp)return;
    const controller=new AbortController();activeRequest.current?.abort();activeRequest.current=controller;setBusy(true);setRouteError("");
    const timer=setTimeout(()=>controller.abort(),28000);
    try{const points=await requestRouteStations(custom,controller.signal);setExtraStations(points);setLookedUp(true);setStationNotice(points.length+" mapped charger points retrieved for the corridor. Availability is not live.");}
    catch{setStationNotice("Public charger lookup unavailable. Still showing the included station snapshot; incomplete coverage is possible.")}
    finally{clearTimeout(timer);setBusy(false)}
  };
  const [values,setValues]=useState(()=>vehicle?{...initial,capacity:String(vehicle.capacity),consumption:String(vehicle.consumption),power:String(vehicle.power||(vehicle.category==="Scooter"?.7:40))}:initial);
  const [showSettings,setShowSettings]=useState(false);
  const [saved,setSaved]=useState(false);
  const [settingsInput,setSettingsInput]=useState(initial);
  const route=routeId==="custom"&&custom?custom:routes.find(r=>r.id===routeId)||routes[0];
  const mapped=useMemo(()=>routeId==="custom"?combineStations(stationData.stations,extraStations):stationData.stations,[routeId,extraStations]);
  const candidates=useMemo(()=>routeCandidates(route,mapped),[route,mapped]);
  const result=useMemo(()=>{
    try {if(vehicle?.category==="Scooter")throw Error("These OSRM road previews are car routes. For an electric scooter, use the custom-distance planner and verify suitable two-wheeler roads and charging.");if(keys.some(k=>!values[k].trim()))throw Error("Fill in all vehicle assumptions.");return {plans:compareRoutes(route,candidates,Object.fromEntries(keys.map(k=>[k,Number(values[k])]))),error:""}}
    catch(e){return {plans:null,error:e instanceof Error?e.message:"Invalid values"}}
  },[route,candidates,values,vehicle?.category]);
  const plan=result.plans?.[priority];
  const stops=plan?.stops||[];
  return <section aria-label="Route-aware charger map" className="flex-1 min-h-0 overflow-y-auto p-4 md:p-5 text-[#EDF1FF]">
    <header className="flex gap-3 items-center">
      <button aria-label="Back to chargers" onClick={back} className="rounded-xl border border-white/10 bg-white/5 p-2.5"><ArrowLeft size={18}/></button>
      <div><p className="text-xs uppercase text-emerald-300 tracking-widest">Voltline / Route intelligence</p><h1 className="text-xl md:text-2xl font-bold" style={{fontFamily:"'Chakra Petch',sans-serif"}}>Charging Map</h1></div>
    </header>
    <div className="mt-4 grid grid-cols-1 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] gap-4">
      <div className="space-y-3">
        <label className="block text-xs font-semibold text-slate-300">Choose a road route<select aria-label="Choose a sample road route" value={routeId} disabled={busy} onChange={e=>{setRouteId(e.target.value);setSaved(false);setRouteError("")}} className="block bg-[#141A2E] border border-white/10 rounded-xl p-3 text-sm w-full mt-1 text-white">{routes.map(r=><option key={r.id} value={r.id}>{r.label} (sample)</option>)}<option value="custom">Choose my own route</option></select></label>
        {routeId==="custom"&&<form onSubmit={loadCustom} className="rounded-xl border border-emerald-400/25 bg-[#101d27] p-3 space-y-3">
          <h2 className="text-sm font-semibold">Build a custom route</h2>
          <div className="grid sm:grid-cols-2 gap-3">
           <label className="text-xs text-slate-300">Starting point<select disabled={busy} value={startId} aria-label="Starting point" onChange={e=>setStartId(e.target.value)} className="block w-full rounded-lg p-2 mt-1 bg-[#080f1e] border border-white/10 text-white">{cityPoints.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}<option value="custom">Custom coordinates</option></select></label>
           <label className="text-xs text-slate-300">Destination<select disabled={busy} value={endId} aria-label="Destination" onChange={e=>setEndId(e.target.value)} className="block w-full rounded-lg p-2 mt-1 bg-[#080f1e] border border-white/10 text-white">{cityPoints.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}<option value="custom">Custom coordinates</option></select></label>
           {startId==="custom"&&<div className="grid grid-cols-2 gap-2"><label className="text-xs">Start latitude<input required type="number" step="any" disabled={busy} value={startLat} onChange={e=>setStartLat(e.target.value)} className="w-full p-2 bg-[#080f1e] text-white rounded-lg"/></label><label className="text-xs">Start longitude<input required type="number" step="any" disabled={busy} value={startLon} onChange={e=>setStartLon(e.target.value)} className="w-full p-2 bg-[#080f1e] text-white rounded-lg"/></label></div>}
           {endId==="custom"&&<div className="grid grid-cols-2 gap-2"><label className="text-xs">Destination latitude<input required type="number" step="any" disabled={busy} value={endLat} onChange={e=>setEndLat(e.target.value)} className="w-full p-2 bg-[#080f1e] text-white rounded-lg"/></label><label className="text-xs">Destination longitude<input required type="number" step="any" disabled={busy} value={endLon} onChange={e=>setEndLon(e.target.value)} className="w-full p-2 bg-[#080f1e] text-white rounded-lg"/></label></div>}
          </div>
          <p className="text-[11px] text-slate-400">Calculate sends the chosen coordinates to the public OSRM routing service. Use public starting points and avoid sensitive addresses. India-region routes up to 1,600 km; live traffic is not included.</p>
          <button type="submit" disabled={busy} className="rounded-xl w-full bg-[#00E09A] text-[#020F08] py-2.5 text-sm font-semibold disabled:opacity-50">{busy?"Loading…":"Calculate road route"}</button>
          {routeError&&<p role="alert" className="text-xs text-red-300">{routeError}</p>}
          {custom&&<><p className="text-sm text-emerald-300 font-semibold">{custom.label}</p><p className="text-xs text-slate-300">{stationNotice}</p><button type="button" onClick={loadStations} disabled={busy||lookedUp} className="w-full rounded-xl border border-emerald-400/25 text-emerald-300 py-2 text-xs disabled:opacity-50">{lookedUp?"Corridor lookup complete":"Search mapped chargers along route"}</button><p className="text-[10px] text-slate-400">The optional search shares sampled route coordinates with OpenStreetMap Overpass to retrieve public mapped points.</p></>}
        </form>}
        <div className="flex flex-wrap gap-3 text-xs text-slate-300"><span>{fmt(route.distance)} km road route{routeId==="custom"&&!custom?" (sample until calculated)":""}</span><span>{candidates.length} mapped candidates within 5 km</span></div>
        <RoadMap route={route} candidates={candidates} chosen={stops}/>
        <p className="text-[11px] text-slate-400">Road geometry: <a className="underline text-emerald-300" href="https://project-osrm.org/" target="_blank" rel="noreferrer">OSRM</a>. Station snapshot: <a className="underline text-emerald-300" href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap contributors (ODbL)</a>, {stationData.retrieved.slice(0,10)}. Pins are mapped locations, not live availability.</p>
      </div>
      <div className="space-y-3">
        <div className="rounded-2xl border border-emerald-400/25 bg-[#102220] p-4">
          <div className="flex justify-between items-center gap-2"><h2 className="text-sm font-semibold flex gap-2 items-center"><Zap size={16} className="text-emerald-300"/> Vehicle assumptions</h2><button className="text-xs text-emerald-300" onClick={()=>{setSettingsInput(values);setShowSettings(!showSettings)}}>{showSettings?"Close":"Edit"}</button></div>
          {showSettings?<form onSubmit={e=>{e.preventDefault();setValues(settingsInput);setShowSettings(false);setSaved(false)}} className="grid grid-cols-2 gap-2 mt-3">
            {keys.map(k=><label key={k} className="text-[11px] text-slate-300">{labels[k]}<input aria-label={labels[k]} type="number" step="any" value={settingsInput[k]} onChange={e=>setSettingsInput(v=>({...v,[k]:e.target.value}))} className="mt-1 w-full rounded-lg p-2 bg-[#091520] text-white border border-white/10"/></label>)}
            <button type="submit" className="col-span-2 rounded-lg bg-[#00E09A] text-[#020F08] font-semibold p-2 text-sm">Update plan</button>
          </form>:<p className="mt-2 text-xs text-slate-300">{values.capacity} kWh · {values.consumption} kWh/100 km · {values.start}% start · {values.reserve}% reserve</p>}
        </div>
        {result.plans&&<div className="rounded-xl border border-white/10 bg-[#0E1728] p-3"><h2 className="text-sm font-semibold">Optimize charging stops</h2><p className="mt-1 text-[11px] text-slate-400">Compare stop count, approximate detour + charging time, and assumed charging cost. Not live rates or availability.</p><div className="grid gap-2 mt-3">{priorities.map(opt=>{const item=result.plans[opt.id];return <button key={opt.id} aria-pressed={priority===opt.id} onClick={()=>{setPriority(opt.id);setSaved(false)}} className={"rounded-lg p-2.5 text-left border "+(priority===opt.id?"border-emerald-400/50 bg-emerald-400/10":"border-white/10 bg-[#0A1322]")}><strong className="text-sm">{opt.label}</strong><p className="text-xs text-slate-300 mt-1">{item.complete?item.stops.length+" stops · "+Math.ceil(item.extraMinutes)+" min extra · ₹"+Math.round(item.cost):"Incomplete coverage"}</p></button>})}</div></div>}
        {result.error?<p role="alert" className="rounded-xl border border-red-400/30 p-3 text-red-300 text-sm">{result.error}</p>:plan&&<>
          <div className="rounded-2xl bg-[#141A2E] p-4 border border-white/10">
            <h2 className="font-bold text-sm">{plan.complete?plan.stops.length+" suggested charging "+(plan.stops.length===1?"stop":"stops"):"Incomplete route coverage"}</h2>
            {plan.complete?<div className="grid grid-cols-2 gap-2 mt-3 text-xs"><div><strong className="block text-lg text-emerald-300">{Math.round(plan.arrival)}%</strong>Arrival charge</div><div><strong className="block text-lg text-emerald-300">{Math.ceil(plan.minutes)} min</strong>Charging time</div><div><strong className="block text-lg text-emerald-300">₹{Math.round(plan.cost)}</strong>Estimated charge cost</div><div><strong className="block text-lg text-emerald-300">{fmt(plan.detourKm)} km</strong>Estimated detours</div></div>:<div role="status" className="flex gap-2 mt-2 text-xs text-amber-300"><AlertTriangle size={16} className="shrink-0"/><span>Mapped stations do not cover the entire trip with these assumptions. Reachable route distance is approximately {fmt(plan.reachableKm)} km. Do not rely on this as a complete itinerary.</span></div>}
          </div>
          {stops.map((s,i)=><article key={s.id} className="rounded-xl border border-emerald-400/20 bg-[#0E1923] p-3"><p className="text-[10px] text-emerald-300 uppercase">Stop {i+1} · route km {fmt(s.km)}</p><h3 className="font-semibold text-sm mt-1">{s.name}</h3><p className="text-xs text-slate-300 mt-1">Charge {Math.round(s.arrive)}% → {Math.round(s.depart)}% · {fmt(s.kwh)} kWh · ₹{Math.round(s.cost)}</p><p className="text-[11px] text-slate-400 mt-1">Offset {fmt(s.offset)} km; access: {s.access}. Verify charger and road access.</p><a href={googleMapsURL(s)} target="_blank" rel="noreferrer" className="inline-flex gap-1 items-center text-xs text-emerald-300 mt-2">Open in Google Maps <ExternalLink size={12}/></a><button onClick={()=>onFavorite(s)} aria-label={"Toggle favourite "+s.name} aria-pressed={favorites.some(f=>f.id===s.id)} className="ml-2 text-emerald-300 inline-flex"><Heart size={15} fill={favorites.some(f=>f.id===s.id)?"currentColor":"none"}/></button></article>)}
        </>}
        <details className="rounded-xl border border-white/10 p-3 bg-[#0E1221]"><summary className="text-sm cursor-pointer">All {candidates.length} mapped candidates</summary><div className="mt-2 max-h-56 overflow-auto flex flex-col gap-2">{candidates.map(s=><div key={s.id} className="flex items-center gap-2 text-xs rounded-lg bg-white/5 p-2"><a href={googleMapsURL(s)} target="_blank" rel="noreferrer" className="flex-1 min-w-0"><span className="text-white">{s.name}</span><span className="block text-slate-400">km {fmt(s.km)} · offset {fmt(s.offset)} km · {s.access}</span></a><button aria-label={"Favourite "+s.name} aria-pressed={favorites.some(f=>f.id===s.id)} onClick={()=>onFavorite(s)} className="text-emerald-300 p-2"><Heart size={16} fill={favorites.some(f=>f.id===s.id)?"currentColor":"none"}/></button></div>)}</div></details>
        {plan&&<button onClick={()=>{onSaveTrip({kind:"road",route:route.label,distance:route.distance,stops:plan.stops.length,cost:plan.cost,settings:{...values,priority},complete:plan.complete});setSaved(true)}} disabled={busy||routeId==="custom"&&!custom} className="w-full rounded-xl bg-emerald-400 disabled:opacity-50 text-[#020F08] font-semibold py-3 text-sm">{saved?"Route saved locally":"Save road trip"}</button>}
        <button onClick={planner} className="w-full rounded-xl border border-emerald-400/30 text-emerald-300 py-3 text-sm">Open custom-distance planner</button>
        <p className="text-[11px] text-slate-400">Portfolio demo, not live navigation. Detours use 1.5× straight-line offsets each way; traffic, connector fit, station access and operating status are not confirmed. Check with operators before travelling.</p>
      </div>
    </div>
  </section>
}
