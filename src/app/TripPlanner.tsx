import { useMemo, useState } from "react";
import { ArrowLeft, Battery, Clock, MapPin, Navigation2, Zap, IndianRupee, CheckCircle } from "lucide-react";
import { defaults, planTrip } from "./tripPlanner.mjs";

const presets = [
  {label:"City run", km:40},
  {label:"Weekend", km:250},
  {label:"Long trip", km:570},
];
const fields = [
 {key:"distance", label:"Trip distance",unit:"km",min:1,max:3000,step:1},
 {key:"capacity",label:"Battery capacity",unit:"kWh",min:2,max:150,step:0.1},
 {key:"consumption",label:"Energy consumption",unit:"kWh/100 km",min:2,max:35,step:0.1},
 {key:"start",label:"Starting charge",unit:"%",min:5,max:100,step:1},
 {key:"reserve",label:"Minimum reserve",unit:"%",min:5,max:40,step:1},
 {key:"target",label:"Charge target",unit:"%",min:20,max:100,step:1},
 {key:"power",label:"Average charger power",unit:"kW",min:0.3,max:350,step:0.1},
 {key:"rate",label:"Charging tariff",unit:"₹/kWh",min:0,max:100,step:0.5},
 {key:"speed",label:"Average driving speed",unit:"km/h",min:10,max:120,step:1},
] as const;
type Values=Record<keyof typeof defaults,string>;
const initial = Object.fromEntries(Object.entries(defaults).map(([k,v])=>[k,String(v)])) as Values;
const duration=(hours:number)=>{const minutes=Math.round(hours*60);return Math.floor(minutes/60)+"h "+minutes%60+"m"};
const fmt=(n:number)=>n.toFixed(1);
export default function TripPlanner({back,onRouteMap,vehicle,onSaveTrip,savedTrips=[]}:{back:()=>void;onRouteMap:()=>void;vehicle?:any;onSaveTrip:(trip:any)=>void;savedTrips?:any[]}) {
  const [values,setValues]=useState<Values>(()=>vehicle?{...initial,capacity:String(vehicle.capacity),consumption:String(vehicle.consumption),power:String(vehicle.power||(vehicle.category==="Scooter"?.7:40)),...(vehicle.category==="Scooter"?{distance:"40",speed:"30"}:{})}:initial);
  const [route,setRoute]=useState(vehicle?.category==="Scooter"?"City run":"Long trip");
  const [saved,setSaved]=useState(false);
  const result=useMemo(()=>{
    try {
      if(Object.values(values).some(v=>!v.trim())) throw Error("Complete all fields to calculate the trip.");
      return {plan:planTrip(values),error:""};
    } catch(error){return {plan:null,error:error instanceof Error?error.message:"Invalid inputs"};}
  },[values]);
  const p=result.plan;
  const lastTrip=savedTrips.find(t=>t.kind==="distance"&&t.settings&&Object.keys(defaults).every(k=>typeof t.settings[k]==="string"));
  const update=(key:keyof Values,value:string)=>{setValues(old=>({...old,[key]:value}));setSaved(false);if(key==="distance")setRoute("Custom trip")};
  return <section className="flex-1 min-h-0 overflow-y-auto px-4 py-3 flex flex-col gap-4 text-[#EDF1FF]" aria-label="Trip planner">
    <header className="flex items-center gap-3">
      <button aria-label="Back to chargers" onClick={back} className="rounded-xl border border-white/10 bg-white/5 p-2.5"><ArrowLeft size={18}/></button>
      <div><p className="text-[10px] uppercase tracking-wider text-[#00E09A]">Voltline / Explore</p><h1 className="text-xl font-bold" style={{fontFamily:"'Chakra Petch',sans-serif"}}>Trip Planner</h1></div>
    </header>
    {vehicle&&<p className="rounded-xl bg-emerald-400/5 border border-emerald-400/20 px-3 py-2 text-xs text-emerald-300">Active vehicle: {vehicle.name} · editable assumptions</p>}
    <button onClick={onRouteMap} className="rounded-xl border border-emerald-400/30 text-emerald-300 py-2.5 text-sm">Plan with mapped chargers</button>
    <div className="rounded-2xl border border-emerald-400/20 bg-[#0E1923] p-3">
      <div className="flex gap-2 items-center"><Navigation2 size={16} className="text-[#00E09A]"/><span className="font-semibold text-sm">{route}</span></div>
      <p className="mt-1 text-[11px] text-slate-400">Choose an illustrative distance or enter the distance from your own route.</p>
      <div className="flex flex-wrap gap-2 mt-3">
      {presets.map(x=><button key={x.label} onClick={()=>{setValues(v=>({...v,distance:String(x.km)}));setRoute(x.label);setSaved(false)}} aria-pressed={route===x.label} className={"text-[11px] rounded-lg border px-2 py-2 "+(route===x.label?"border-emerald-400/50 bg-emerald-400/10 text-emerald-300":"border-white/10 text-slate-400")}>{x.label} · {x.km} km</button>)}
      </div>
    </div>
    <div className="grid grid-cols-2 gap-2">
      {fields.map(f=><label key={f.key} className="min-w-0 rounded-xl p-2.5 bg-[#141A2E] border border-white/5">
        <span className="block text-[11px] text-slate-300">{f.label}</span>
        <div className="flex flex-wrap items-baseline gap-1 mt-1"><input type="number" aria-label={f.label} min={f.min} max={f.max} step={f.step} value={values[f.key]} onChange={e=>update(f.key,e.target.value)} className="bg-transparent w-full min-w-0 text-base text-white font-semibold outline-none focus:ring-1 focus:ring-emerald-400 rounded"/><span className="text-[10px] text-slate-400">{f.unit}</span></div>
      </label>)}
    </div>
    {result.error?<div role="alert" className="rounded-xl border border-red-400/30 p-3 text-sm text-red-300">{result.error}</div>:p&&<>
      <div className="rounded-2xl bg-gradient-to-br from-[#12302A] to-[#0E1827] border border-emerald-400/20 p-4">
        <p className="text-xs text-emerald-300 font-semibold">TRIP ESTIMATE</p>
        <h2 className="mt-1 text-2xl font-bold" aria-label="Charging stop count">{p.stops.length} charging {p.stops.length===1?"stop":"stops"}</h2>
        <p className="text-xs text-slate-300">{fmt(p.initialRange)} km before reserve · {Math.round(p.destination)}% arrival charge</p>
        <div className="grid grid-cols-2 mt-3 gap-2">
          {[
           ["Energy needed",fmt(p.energy)+" kWh",Battery],
           ["Charging time",duration(p.chargingHours),Clock],
           ["Trip duration",duration(p.totalHours),Navigation2],
           ["En-route cost","₹"+Math.round(p.cost),IndianRupee]
          ].map(([label,value,Icon]:any)=><div key={label} className="min-w-0 rounded-xl bg-[#0A1422] p-2.5"><Icon size={14} className="text-emerald-300"/><strong className="block text-sm mt-1">{value}</strong><span className="text-[10px] text-slate-400">{label}</span></div>)}
        </div>
      </div>
      <div className="rounded-2xl border border-white/10 bg-[#0E1221] p-3">
        <h3 className="text-sm font-bold flex items-center gap-2"><MapPin size={16} className="text-[#00E09A]"/> Suggested stop distances</h3>
        <div className="relative border-l border-emerald-400/40 ml-2 pl-4 mt-3 flex flex-col gap-3">
          <div><p className="text-xs font-semibold">Start · 0 km</p><p className="text-[11px] text-slate-400">{values.start}% charge</p></div>
          {p.stops.map((stop,index)=><div key={index} className="relative rounded-xl bg-white/5 p-2.5"><span className="absolute -left-[21px] top-4 h-2 w-2 rounded-full bg-[#00E09A]"/><p className="text-xs text-emerald-300 font-semibold">Stop {index+1} · km {fmt(stop.km)}</p><p className="text-[11px] mt-1 text-white">Charge {Math.round(stop.arrival)}% → {Math.round(stop.departure)}%</p><p className="text-[11px] text-slate-400">{fmt(stop.kwh)} kWh · {Math.ceil(stop.minutes)} min · ₹{Math.round(stop.cost)}</p></div>)}
          <div className="flex gap-2 items-center"><CheckCircle size={15} className="text-emerald-300"/><div><p className="text-xs font-semibold">Destination · {values.distance} km</p><p className="text-[11px] text-slate-400">{Math.round(p.destination)}% estimated charge</p></div></div>
        </div>
      </div>
      <button onClick={()=>{try{onSaveTrip({kind:"distance",route,distance:Number(values.distance),stops:p.stops.length,cost:p.cost,settings:values,complete:true});setSaved(true)}catch{setSaved(false)}}} className="rounded-xl bg-[#00E09A] text-[#020F08] font-bold py-3 text-sm">{saved?"Trip saved":"Save Trip Locally"}</button>
      <button disabled={!lastTrip} onClick={()=>{if(lastTrip){setValues(lastTrip.settings);setRoute(String(lastTrip.route||"Saved trip"));setSaved(true)}}} className="rounded-xl border border-emerald-400/30 text-emerald-300 p-2 text-xs">Load Saved Trip</button>
      </>}
    <p className="text-[11px] leading-relaxed text-slate-400">Planning model only. Stops are theoretical distances, not confirmed station locations. Estimates assume constant consumption, 90% charging efficiency and average charger power. Cost excludes energy already in the battery, fees, traffic and detours. Verify real chargers before driving.</p>
  </section>
}
