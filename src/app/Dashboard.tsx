import {useState,useEffect,useRef} from "react";
import ChargingAnalytics from "./ChargingAnalytics";
import {Battery,Car,Zap,MapPin,Navigation2,ArrowUpRight,Bookmark,Clock,Plus,Check,Trash2,Edit3,Receipt,Heart} from "lucide-react";
import {summary} from "./garage.mjs";
import {googleMapsURL,validCoordinates} from "./mapLinks.mjs";
import stationData from "./map-data/stations.json";
import {VehiclePicker} from "./VehiclePicker.tsx";
import {asGarageVehicle} from "./vehicleCatalog.mjs";

const empty={name:"",capacity:"60",consumption:"18",connector:"CCS2",category:"Car",power:"40"};
type Props={garage:any;onNavigate:(screen:"find-charger"|"trip-planner"|"route-map")=>void;onSaveVehicle:(input:any)=>void;onSelectVehicle:(id:string)=>void;onRemoveVehicle:(id:string)=>void;onFavorite:(station:any)=>void;persisted:boolean;cloudStatus?:string};
const date=(value:string)=>new Date(value).toLocaleDateString(undefined,{month:"short",day:"numeric"});
export default function Dashboard({garage,onNavigate,onSaveVehicle,onSelectVehicle,onRemoveVehicle,onFavorite,persisted,cloudStatus}:Props){
 const stats=summary(garage);const active=garage.vehicles.find((v:any)=>v.id===garage.activeVehicleId);
 const [form,setForm]=useState<any>(empty);const [editing,setEditing]=useState(false);const [catalog,setCatalog]=useState(false);const [error,setError]=useState("");
 const formRef=useRef<HTMLFormElement>(null);const fieldRef=useRef<HTMLInputElement>(null);
 useEffect(()=>{if(editing){const frame=requestAnimationFrame(()=>{formRef.current?.scrollIntoView({block:"start",behavior:"auto"});if(!catalog)fieldRef.current?.focus({preventScroll:true})});return()=>cancelAnimationFrame(frame)}},[editing,catalog]);
 const edit=(v?:any)=>{setForm(v?{...v,capacity:String(v.capacity),consumption:String(v.consumption)}:{...empty});setEditing(true);setCatalog(!v);setError("")};
 return <section aria-label="Driver dashboard" className="flex-1 min-h-0 overflow-y-auto px-4 md:px-7 py-4 text-[#EDF1FF]">
  <header className="flex items-center justify-between gap-3"><div><div className="inline-flex gap-2 items-center text-xs font-medium text-emerald-300"><span className="h-2 w-2 bg-emerald-400 rounded-full"/>YOUR EV WORKSPACE</div><h1 className="text-2xl md:text-4xl mt-1 font-bold tracking-tight" style={{fontFamily:"'Chakra Petch',sans-serif"}}>Ready for the road?</h1><p className="text-xs md:text-sm text-slate-400 mt-1">Plan smarter. Keep every trip and charge in view.</p></div><div className="shrink-0 rounded-2xl p-3 bg-emerald-400/10 border border-emerald-400/20"><Zap size={26} className="text-[#00E09A]" fill="#00E09A"/></div></header>
  <div className="grid lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] gap-4 mt-5">
   <div className="relative overflow-hidden rounded-3xl border border-emerald-400/20 p-5 bg-gradient-to-br from-[#15382e] to-[#10182a]">
    <div className="pointer-events-none absolute -right-8 -top-12 h-44 w-44 rounded-full border-[18px] border-emerald-400/5"/><p className="text-[10px] tracking-widest text-emerald-300 font-semibold">ACTIVE VEHICLE</p>
    <div className="flex items-center gap-3 mt-3"><Car size={46} strokeWidth={1.4} className="shrink-0 text-[#00E09A]"/><div className="min-w-0"><h2 className="text-xl md:text-2xl font-bold break-words">{active?.name||"Your EV garage"}</h2><p className="text-xs text-slate-300 mt-1">{active?active.capacity+" kWh battery · "+active.connector:"Add a vehicle to personalize route estimates."}</p></div></div>
    {active&&<div className="flex flex-wrap gap-3 mt-4"><div className="rounded-xl bg-[#081610]/60 p-3 flex-1 min-w-24"><p className="text-[10px] text-slate-400">Estimated full range</p><strong className="text-lg text-emerald-300">{Math.round(active.capacity/active.consumption*100)} km</strong></div><div className="rounded-xl bg-[#081610]/60 p-3 flex-1 min-w-24"><p className="text-[10px] text-slate-400">Consumption</p><strong className="text-lg text-emerald-300">{active.consumption} <small className="text-[10px]">kWh/100km</small></strong></div></div>}
    <button onClick={()=>edit(active)} className="relative flex items-center gap-2 text-xs mt-4 py-2.5 px-3 rounded-xl bg-[#00E09A] text-[#020F08] font-semibold">{active?<Edit3 size={14}/>:<Plus size={14}/>} {active?"Edit active vehicle":"Add a vehicle"}</button>
   </div>
   <div className="grid grid-cols-2 gap-3">
   {[["Saved trips",stats.trips,Navigation2],["Favourites",stats.favorites,Heart],["Demo sessions",stats.sessions,Zap],["Energy delivered",stats.energy.toFixed(1)+" kWh",Battery]].map(([label,value,Icon]:any)=><div key={label} className="rounded-2xl border border-white/10 bg-[#141A2E] p-4"><Icon className="text-emerald-300" size={19}/><strong className="block text-xl md:text-2xl mt-2">{value}</strong><span className="text-[11px] text-slate-400">{label}</span></div>)}
   </div>
  </div>
  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-4">
   {[["Find chargers","Explore real mapped stations",MapPin,"find-charger"],["Plan a trip","Estimate range and cost",Navigation2,"trip-planner"],["Road map","Explore real mapped chargers",Zap,"route-map"]].map(([title,desc,Icon,screen]:any)=><button key={screen} onClick={()=>onNavigate(screen)} className="rounded-2xl border border-white/10 bg-[#0E1728] flex items-center gap-3 p-3 text-left hover:border-emerald-400/40"><div className="p-2 rounded-xl bg-emerald-400/10 text-emerald-300"><Icon size={20}/></div><div className="min-w-0 flex-1"><strong className="text-sm">{title}</strong><p className="text-[10px] text-slate-400 mt-0.5">{desc}</p></div><ArrowUpRight size={15} className="text-slate-400 shrink-0"/></button>)}
  </div>
  {editing&&<form ref={formRef} aria-label="Vehicle form" onSubmit={e=>{e.preventDefault();try{onSaveVehicle(form);setEditing(false);setError("")}catch(e){setError(e instanceof Error?e.message:"Invalid vehicle")}}} className="mt-4 rounded-2xl bg-[#141A2E] border border-emerald-400/25 p-4">
    <div className="flex items-center justify-between mb-3"><h2 className="font-semibold text-sm">{form.id?"Edit vehicle":"Add vehicle"}</h2><button type="button" onClick={()=>setCatalog(v=>!v)} className="text-xs text-emerald-300">{catalog?"Hide catalog":"Choose EV model"}</button></div>
    {catalog&&<div className="mb-4"><VehiclePicker compact selectedId={form.catalogId} onPick={v=>{setForm((old:any)=>({...asGarageVehicle(v),id:old.id,capacity:String(v.capacity),consumption:String(v.consumption),power:String(v.power)}));setCatalog(false)}}/></div>}
    <div className="grid sm:grid-cols-2 gap-3">
    {[["name","Vehicle name","text"],["capacity","Battery capacity (kWh)","number"],["consumption","Consumption (kWh/100 km)","number"],["power","Average charging power (kW)","number"]].map(([key,label,type])=><label key={key} className="text-xs text-slate-300">{label}<input ref={key==="name"?fieldRef:undefined} aria-label={label} required type={type} step={type==="number"?"any":undefined} maxLength={key==="name"?50:undefined} value={form[key]} onChange={e=>setForm((v:any)=>({...v,[key]:e.target.value}))} className="block mt-1 p-2.5 rounded-xl bg-[#0A1220] text-white border border-white/10 w-full"/></label>)}
    <label className="text-xs text-slate-300">Connector<select aria-label="Connector" value={form.connector} onChange={e=>setForm((v:any)=>({...v,connector:e.target.value}))} className="block mt-1 p-2.5 rounded-xl bg-[#0A1220] text-white border border-white/10 w-full">{["CCS","CCS2","Type 2","CHAdeMO","NACS","Verify two-wheeler connector","Unknown"].map(v=><option key={v}>{v}</option>)}</select></label>
    <label className="text-xs text-slate-300">Vehicle type<select aria-label="Vehicle type" value={form.category||"Car"} onChange={e=>setForm((v:any)=>({...v,category:e.target.value}))} className="block mt-1 p-2.5 rounded-xl bg-[#0A1220] text-white border border-white/10 w-full"><option>Car</option><option>Scooter</option></select></label>
    </div>
    <p className="text-[11px] text-slate-400 mt-3">Set your own vehicle assumptions. These values personalize estimates, not live vehicle telemetry.</p>
    {error&&<p role="alert" className="mt-2 text-red-300 text-xs">{error}</p>}
    <div className="flex gap-2 mt-3 sticky bottom-0 z-10 py-2 bg-[#141A2E]"><button type="submit" className="bg-[#00E09A] text-[#020F08] px-4 py-2 rounded-xl text-sm font-semibold">Save vehicle</button><button type="button" onClick={()=>setEditing(false)} className="border border-white/10 rounded-xl px-4 text-sm">Cancel</button></div>
  </form>}
  <ChargingAnalytics sessions={garage.sessions}/>
  <div className="grid md:grid-cols-2 gap-4 mt-5">
   <div className="rounded-2xl border border-white/10 bg-[#0E1221] p-4"><div className="flex items-center justify-between"><h2 className="text-sm font-bold flex items-center gap-2"><Car size={16} className="text-emerald-300"/> Garage</h2><button onClick={()=>edit()} className="text-xs text-emerald-300">+ Add</button></div>
    {garage.vehicles.length===0?<p className="mt-3 text-xs text-slate-400">No saved vehicles yet.</p>:garage.vehicles.map((v:any)=><div key={v.id} className="mt-2 p-3 rounded-xl bg-white/5 flex gap-2 items-center"><button aria-label={"Select "+v.name} aria-pressed={active?.id===v.id} onClick={()=>onSelectVehicle(v.id)} className="flex-1 min-w-0 text-left"><strong className="text-xs break-words">{v.name} {active?.id===v.id&&<Check size={12} className="inline text-emerald-300"/>}</strong><p className="text-[11px] text-slate-400">{v.capacity} kWh · {v.connector}</p></button><button onClick={()=>edit(v)} aria-label={"Edit "+v.name} className="p-2 rounded-lg bg-white/5"><Edit3 size={14}/></button><button onClick={()=>onRemoveVehicle(v.id)} aria-label={"Remove "+v.name} className="p-2 rounded-lg bg-red-400/10 text-red-300"><Trash2 size={14}/></button></div>)}
   </div>
   <div className="rounded-2xl border border-white/10 bg-[#0E1221] p-4"><h2 className="text-sm font-bold flex items-center gap-2"><Bookmark size={16} className="text-emerald-300"/> Favourite chargers</h2>
    {garage.favorites.length===0?<p className="mt-3 text-xs text-slate-400">Save a charging location from the Road map.</p>:garage.favorites.map((s:any)=><div key={s.id} className="flex gap-2 items-center p-3 rounded-xl bg-white/5 mt-2"><div className="min-w-0 flex-1"><strong className="text-xs break-words">{s.name}</strong><p className="text-[11px] text-slate-400">Availability unverified</p><a href={googleMapsURL(s,stationData.stations.find(x=>x.id===s.id))} target="_blank" rel="noreferrer" className="text-[11px] text-emerald-300">{validCoordinates(s)||stationData.stations.some(x=>x.id===s.id)?"Open in Google Maps":"Search name in Google Maps"}</a></div><button aria-label={"Remove favourite "+s.name} onClick={()=>onFavorite(s)} className="p-2 text-emerald-300"><Heart size={16} fill="currentColor"/></button></div>)}
   </div>
   <div className="rounded-2xl border border-white/10 bg-[#0E1221] p-4"><h2 className="text-sm font-bold flex items-center gap-2"><Navigation2 size={16} className="text-emerald-300"/> Recent trips</h2>
    {garage.trips.length===0?<p className="mt-3 text-xs text-slate-400">Your saved route estimates appear here.</p>:garage.trips.map((t:any)=><div key={t.id} className="rounded-xl bg-white/5 p-3 mt-2 flex justify-between gap-2"><div className="min-w-0"><strong className="text-xs break-words">{t.route}</strong><p className="text-[11px] text-slate-400">{Math.round(t.distance)} km · {t.stops} stops · {date(t.date)}{t.complete===false?" · incomplete coverage":""}</p></div><span className="text-xs text-emerald-300 shrink-0">₹{Math.round(t.cost)}</span></div>)}
   </div>
   <div className="rounded-2xl border border-white/10 bg-[#0E1221] p-4"><h2 className="text-sm font-bold flex items-center gap-2"><Receipt size={16} className="text-emerald-300"/> Demo charging history</h2>
    {garage.sessions.length===0?<p className="mt-3 text-xs text-slate-400">Complete a simulated charging session to see your receipt history here.</p>:garage.sessions.map((s:any)=><div key={s.id} className="rounded-xl bg-white/5 p-3 mt-2 flex justify-between gap-2"><div className="min-w-0"><strong className="text-xs break-words">{s.station}</strong><p className="text-[11px] text-slate-400">{s.kwh} kWh · {s.minutes} min · {date(s.date)} · demo</p></div><span className="text-xs text-emerald-300 shrink-0">{"$"+s.cost.toFixed(2)}</span></div>)}
   </div>
  </div>
  <p className="text-[11px] text-slate-400 mt-4">{cloudStatus?"Private account library syncs via Supabase. Demo guest data is separate.":persisted?"Saved only in this browser. No account or payment details are stored.":"Browser storage unavailable; changes will not persist after reload."} Charging and payments are simulations; real map availability is not verified.</p>
 </section>
}
