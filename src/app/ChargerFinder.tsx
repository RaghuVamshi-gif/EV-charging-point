import {useEffect,useMemo,useRef,useState} from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import {ArrowLeft,MapPin,Search,Heart,ExternalLink,Zap,Info,SlidersHorizontal,Navigation2} from "lucide-react";
import {googleMapsURL} from "./mapLinks.mjs";
import stationData from "./map-data/stations.json";
import {cities,findChargers,accessLabel,refreshCityStations} from "./chargerFinder.mjs";

function FinderMap({stations,city,selected,onSelect}:{stations:any[];city:string;selected:string|null;onSelect:(id:string)=>void}){
 const root=useRef<HTMLDivElement>(null);const map=useRef<L.Map|null>(null);const group=useRef<L.LayerGroup|null>(null);
 const markers=useRef<Map<string,L.CircleMarker>>(new Map());
 const [tileError,setTileError]=useState(false);
 useEffect(()=>{
  if(!root.current)return;const m=L.map(root.current,{scrollWheelZoom:false,zoomAnimation:false,fadeAnimation:false,markerZoomAnimation:false}).setView([12.9716,77.5946],10);
  L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png",{attribution:'&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap contributors</a>',maxZoom:19}).on("tileerror",()=>setTileError(true)).on("tileload",()=>setTileError(false)).addTo(m);
  map.current=m;group.current=L.layerGroup().addTo(m);let alive=true;const observer=new ResizeObserver(()=>{if(alive&&map.current===m)m.invalidateSize({animate:false})});observer.observe(root.current);
  return()=>{alive=false;observer.disconnect();m.stop();m.remove();group.current=null;map.current=null};
 },[]);
 useEffect(()=>{
  if(!map.current||!group.current)return;const g=group.current,m=map.current;m.stop();g.clearLayers();markers.current.clear();
  for(const s of stations){
   const point=L.circleMarker([s.lat,s.lon],{radius:6,color:"#09251b",weight:2,fillColor:"#00e09a",fillOpacity:.95}).addTo(g);
   const popup=document.createElement("div");const title=document.createElement("strong");title.textContent=s.name;popup.append(title);
   const text=document.createElement("p");text.textContent="Mapped location only; confirm charger status and connector.";popup.append(text);
   point.bindPopup(popup);point.on("click",()=>onSelect(s.id));markers.current.set(s.id,point);
  }
  if(stations.length)m.fitBounds(L.latLngBounds(stations.map(s=>[s.lat,s.lon])),{padding:[24,24],maxZoom:13,animate:false});
  else{const c=cities.find(c=>c.id===city);if(c)m.setView([c.lat,c.lon],10,{animate:false})}
 },[stations,city,onSelect]);
 useEffect(()=>{
  markers.current.forEach((marker,id)=>marker.setStyle({radius:id===selected?10:6,color:id===selected?"#ffffff":"#09251b",weight:id===selected?3:2}));
  if(selected&&markers.current.has(selected)){const marker=markers.current.get(selected)!;map.current?.panTo(marker.getLatLng(),{animate:false});marker.openPopup()}
 },[selected]);
 return <div><div ref={root} aria-label="Map of real charging locations" className="h-[250px] lg:h-[440px] w-full rounded-2xl bg-[#18263a] z-0"/>{tileError&&<p className="text-[11px] text-amber-300 mt-1">Map tiles temporarily unavailable. Station list and markers are still usable.</p>}</div>
}
export default function ChargerFinder({favorites,onFavorite,simulator,onBack}:{favorites:any[];onFavorite:(station:any)=>void;simulator:()=>void;onBack:()=>void}){
 const [city,setCity]=useState("bengaluru"),[query,setQuery]=useState(""),[radius,setRadius]=useState(50),[access,setAccess]=useState("all"),[connector,setConnector]=useState("all");
 const [selected,setSelected]=useState<string|null>(null);const [extra,setExtra]=useState<any[]>([]);const [refreshing,setRefreshing]=useState(false);const [refreshNote,setRefreshNote]=useState("");const lastRefresh=useRef<Record<string,number>>({});const refreshRequest=useRef<AbortController|null>(null);useEffect(()=>()=>refreshRequest.current?.abort(),[]);
 async function refresh(){if(refreshing||city==="all")return;if(Date.now()-(lastRefresh.current[city]||0)<60000){setRefreshNote("Please wait one minute before refreshing this city again.");return}lastRefresh.current[city]=Date.now();const c=city;let controller=new AbortController();refreshRequest.current=controller;setRefreshing(true);setRefreshNote("");const timer=setTimeout(()=>controller.abort(),25000);try{const points=await refreshCityStations(c,controller.signal);setExtra(old=>Array.from(new Map([...old,...points].map(x=>[x.id,x])).values()));setSelected(null);setRefreshNote(points.length+" mapped points received near "+cities.find(x=>x.id===c)?.name+". Not live availability.");}catch{setRefreshNote("Could not refresh mapped points. Included snapshot is still available.")}finally{clearTimeout(timer);setRefreshing(false)}}const [namedOnly,setNamedOnly]=useState(false);
 const combined=useMemo(()=>Array.from(new Map([...stationData.stations,...extra].map(x=>[x.id,x])).values()),[extra]);
 const shown=useMemo(()=>findChargers(combined,{city,query,radius,access,connector,namedOnly}),[combined,city,query,radius,access,connector,namedOnly]);
 const chosen=shown.find(s=>s.id===selected);
 const detailsRef=useRef<HTMLDivElement>(null);useEffect(()=>{if(selected&&detailsRef.current)detailsRef.current.scrollIntoView({block:"nearest",behavior:"auto"})},[selected]);
 const format=(s:any)=>s.distance===null?"Mapped point":s.distance.toFixed(1)+" km from city centre";
 const fav=(id:string)=>favorites.some(s=>s.id===id);
 return <section aria-label="Real charger finder" className="flex-1 min-h-0 overflow-y-auto px-4 md:px-6 py-4 text-[#EDF1FF]">
  <div className="flex items-center gap-3"><button aria-label="Back to dashboard" onClick={onBack} className="p-2.5 rounded-xl border border-white/10 bg-white/5"><ArrowLeft size={18}/></button><div><p className="text-xs text-emerald-300 uppercase tracking-wider">Voltline / discover</p><h1 className="text-xl md:text-3xl font-bold" style={{fontFamily:"'Chakra Petch',sans-serif"}}>Find chargers</h1><p className="text-xs text-slate-400">Explore real locations from OpenStreetMap.</p></div></div>
  <div className="mt-4 rounded-2xl border border-white/10 bg-[#0E1728] p-3 grid grid-cols-2 lg:grid-cols-4 gap-3">
   <label className="col-span-2 lg:col-span-2 text-xs text-slate-300">Search stations<div className="relative mt-1"><Search size={15} className="absolute left-3 top-3 text-slate-400"/><input aria-label="Search mapped chargers" value={query} onChange={e=>{setQuery(e.target.value);setSelected(null)}} placeholder="Station or operator" className="w-full bg-[#080f1e] border border-white/10 p-2.5 pl-9 rounded-xl text-white"/></div></label>
   <label className="text-xs text-slate-300">City<select aria-label="Charger city" disabled={refreshing} value={city} onChange={e=>{setCity(e.target.value);setSelected(null)}} className="w-full mt-1 p-2.5 rounded-xl border border-white/10 bg-[#080f1e] text-white">{cities.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}<option value="all">All mapped locations</option></select></label>
   <label className="text-xs text-slate-300">Search radius<select aria-label="Search radius" value={radius} disabled={city==="all"} onChange={e=>{setRadius(Number(e.target.value));setSelected(null)}} className="w-full mt-1 p-2.5 rounded-xl border border-white/10 bg-[#080f1e] text-white disabled:opacity-50">{[10,25,50,100].map(v=><option key={v} value={v}>{v} km</option>)}</select></label>
   <label className="text-xs text-slate-300">Access<select aria-label="Access filter" value={access} onChange={e=>{setAccess(e.target.value);setSelected(null)}} className="w-full mt-1 p-2 rounded-xl border border-white/10 bg-[#080f1e] text-white"><option value="all">All access types</option><option value="public">Public access listed</option><option value="unknown">Not recorded</option></select></label>
   <label className="text-xs text-slate-300">Connector data<select aria-label="Connector data filter" value={connector} onChange={e=>{setConnector(e.target.value);setSelected(null)}} className="w-full mt-1 p-2 rounded-xl border border-white/10 bg-[#080f1e] text-white"><option value="all">All mapped points</option><option value="known">Connector recorded</option><option value="unknown">Unrecorded</option></select></label>
   <div className="col-span-2 flex flex-col sm:flex-row gap-2 items-end"><label className="flex gap-2 items-center text-xs text-slate-300 rounded-xl p-2 border border-white/10 w-full"><input type="checkbox" checked={namedOnly} onChange={e=>{setNamedOnly(e.target.checked);setSelected(null)}}/>Named chargers only</label><button onClick={()=>{setQuery("");setRadius(50);setAccess("all");setConnector("all");setNamedOnly(false);setSelected(null)}} className="w-full text-xs text-emerald-300 border border-emerald-400/25 rounded-xl p-2.5">Reset filters</button></div>
  </div>
  <div className="mt-3 rounded-xl border border-emerald-400/20 bg-[#0E1728] p-3 flex flex-wrap items-center gap-2 justify-between"><div className="min-w-0"><p className="text-xs font-semibold">Update mapped locations</p><p className="text-[11px] text-slate-400">Refresh public map data within 25 km of the selected city, not live port status.</p></div><button disabled={refreshing||city==="all"} onClick={refresh} className="rounded-xl border border-emerald-400/30 text-emerald-300 text-xs p-2.5 disabled:opacity-50">{refreshing?"Refreshing...":"Refresh mapped stations"}</button>{refreshNote&&<p role="status" className="w-full text-xs text-slate-300">{refreshNote}</p>}</div>
  <div className="mt-3 rounded-xl border border-yellow-400/15 bg-yellow-400/5 p-2.5 flex gap-2 text-[11px] text-slate-300"><Info size={15} className="shrink-0 text-yellow-300"/>Locations are real mapped points, not live charger status. Confirm vehicle compatibility, power, access, pricing and availability with the operator.</div>
  <div className="mt-4 grid lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] gap-4">
   <div><FinderMap stations={shown} city={city} selected={selected} onSelect={setSelected}/>
    {chosen&&<div ref={detailsRef} className="mt-3 p-3 rounded-xl border border-emerald-400/25 bg-[#0E1923]"><h2 className="font-semibold text-sm break-words">{chosen.name}</h2><p className="text-xs text-slate-400">{format(chosen)} · {accessLabel(chosen.access)}</p><p className="text-xs mt-1 text-slate-300">Coordinates: {chosen.lat.toFixed(5)}, {chosen.lon.toFixed(5)}</p><div className="flex gap-3 mt-3 flex-wrap"><a href={googleMapsURL(chosen)} target="_blank" rel="noreferrer" className="inline-flex gap-1 items-center text-xs text-emerald-300"><ExternalLink size={13}/>Open in Google Maps</a><button aria-label={"Save "+chosen.name} aria-pressed={fav(chosen.id)} onClick={()=>onFavorite(chosen)} className="inline-flex items-center gap-1 text-xs text-emerald-300"><Heart size={14} fill={fav(chosen.id)?"currentColor":"none"}/>{fav(chosen.id)?"Saved":"Save favourite"}</button></div></div>}
    <p className="text-[11px] text-slate-400 mt-2">Source: <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer" className="text-emerald-300 underline">OpenStreetMap contributors (ODbL)</a>, snapshot {stationData.retrieved.slice(0,10)}. Distances are straight-line estimates from the selected city centre.</p>
   </div>
   <div><h2 className="flex justify-between items-center text-sm font-semibold">Mapped charging stations <span className="text-xs text-emerald-300" role="status">{shown.length} found</span></h2>
    {shown.length===0?<div className="rounded-xl p-4 mt-3 bg-[#141A2E] text-sm text-slate-300">No mapped locations match these filters. Try a wider radius or reset.</div>:<div className="mt-2 lg:max-h-[500px] lg:overflow-y-auto flex flex-col gap-2 pr-1">{shown.map(s=><article key={s.id} className={"p-3 rounded-xl border bg-[#141A2E] "+(selected===s.id?"border-emerald-400/50":"border-white/10")}>
      <div className="flex items-start gap-2">
       <button onClick={()=>setSelected(s.id)} className="flex-1 min-w-0 text-left" aria-label={"View station "+s.id}><h3 className="text-sm font-semibold break-words">{s.name}</h3><p className="text-[11px] text-slate-400 mt-1">{format(s)} · {s.operator||"Operator not recorded"}</p></button>
       <button onClick={()=>onFavorite(s)} aria-label={"Favourite "+s.id} aria-pressed={fav(s.id)} className="text-emerald-300 p-2"><Heart size={17} fill={fav(s.id)?"currentColor":"none"}/></button>
      </div>
      <div className="mt-2 flex gap-2 flex-wrap text-[10px]"><span className={"rounded-full px-2 py-1 "+(["yes","public","permissive"].includes(s.access)?"bg-emerald-400/10 text-emerald-300":"bg-white/5 text-slate-300")}>{accessLabel(s.access)}</span><span className="rounded-full bg-white/5 text-slate-300 px-2 py-1">{s.socket?.length?s.socket.join(", "):"Connector not recorded"}</span><span className="rounded-full bg-amber-400/10 text-amber-300 px-2 py-1">Status unverified</span></div>
    </article>)}</div>}
   </div>
  </div>
  <div className="rounded-2xl border border-white/10 bg-[#0e1728] p-4 flex flex-wrap gap-3 items-center justify-between mt-5"><div><h2 className="text-sm font-bold">Try a simulated charging session</h2><p className="text-xs text-slate-400 mt-1">Separate fictional stations, QR scan, dashboard and demo payment.</p></div><button onClick={simulator} className="bg-[#00E09A] text-[#020F08] rounded-xl px-4 py-3 text-sm flex gap-2 items-center font-semibold"><Zap size={16}/>Open charging simulator</button></div>
 </section>
}
