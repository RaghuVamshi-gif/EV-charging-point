import {useMemo,useState} from "react";
import {Battery,Car,Bike,Search,Check,ExternalLink,Plus,ArrowLeft} from "lucide-react";
import {VEHICLE_CATALOG,filterVehicles,vehicleLabel,asGarageVehicle} from "./vehicleCatalog.mjs";

export function VehiclePicker({onPick,selectedId,compact=false}:{onPick:(vehicle:any)=>void;selectedId?:string;compact?:boolean}){
 const [query,setQuery]=useState(""),[category,setCategory]=useState("All"),[brand,setBrand]=useState("All");
 const results=useMemo(()=>filterVehicles({query,category,brand}),[query,category,brand]);
 const brands=Array.from(new Set(VEHICLE_CATALOG.map(v=>v.brand)));
 return <div aria-label="Electric vehicle catalog" className="space-y-3">
  <div className="flex flex-wrap gap-2">{["All","Car","Scooter"].map(x=><button key={x} type="button" aria-pressed={category===x} onClick={()=>{setCategory(x);setBrand("All")}} className={"rounded-full border px-3 py-2 text-xs "+(category===x?"bg-emerald-400/10 text-emerald-300 border-emerald-400/40":"text-slate-400 border-white/10")}>{x==="All"?"All EVs":x==="Car"?"Electric cars":"Electric scooters"}</button>)}</div>
  <div className="grid grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)] gap-2">
   <label className="relative"><Search size={14} className="absolute left-3 top-3 text-slate-400"/><input aria-label="Search electric vehicles" placeholder="Search make or model" value={query} onChange={e=>setQuery(e.target.value)} className="rounded-xl p-2.5 pl-9 text-xs md:text-sm w-full bg-[#0A1322] border border-white/10 text-white"/></label>
   <select aria-label="Filter vehicle brand" value={brand} onChange={e=>setBrand(e.target.value)} className="rounded-xl p-2.5 text-xs md:text-sm w-full bg-[#0A1322] border border-white/10 text-white"><option value="All">All brands</option>{brands.map(b=><option key={b}>{b}</option>)}</select>
  </div>
  <div className="flex justify-between text-xs text-slate-400"><span>{results.length} battery variants</span><span>Manufacturer data</span></div>
  <div className={"grid gap-2 "+(compact?"sm:grid-cols-2 max-h-80 overflow-y-auto":"sm:grid-cols-2")}>
  {results.length===0?<p className="text-sm text-slate-400">No vehicles match. Try another search or add a custom vehicle.</p>:results.map(v=><article key={v.id} className={"p-3 rounded-xl border bg-[#131C2D] "+(selectedId===v.id?"border-emerald-400/60":"border-white/10")}>
   <button type="button" onClick={()=>onPick(v)} aria-label={"Select "+vehicleLabel(v)} aria-pressed={selectedId===v.id} className="w-full flex items-center text-left gap-2 text-white">
    <div className="shrink-0 p-2 rounded-xl bg-emerald-400/10 text-emerald-300">{v.category==="Scooter"?<Bike size={22}/>:<Car size={22}/>}</div>
    <div className="min-w-0 flex-1"><h3 className="text-sm font-semibold">{v.brand} {v.model}</h3><p className="text-xs text-slate-400 mt-1">{v.capacity} kWh · {v.category}</p></div>{selectedId===v.id?<Check size={17} className="text-emerald-300 shrink-0"/>:<Plus size={17} className="text-slate-400 shrink-0"/>}
   </button>
   <div className="mt-2 flex flex-wrap gap-2 text-[10px] text-slate-300"><span className="rounded-md bg-white/5 px-2 py-1">{v.connector}</span><a className="text-emerald-300 inline-flex items-center gap-1" href={v.source} target="_blank" rel="noreferrer">Official specs <ExternalLink size={11}/></a></div>
  </article>)}</div>
  <p className="text-[11px] text-slate-400 leading-relaxed">Battery capacities are manufacturer-published nominal/installed figures. Consumption and average charging power are adjustable estimates, not actual vehicle telemetry. Verify your variant, usable capacity and connector before travel.</p>
 </div>
}
export default function VehicleOnboarding({next,back}:{next:(v?:any)=>void;back:()=>void}){
 const [selected,setSelected]=useState<any>(null);
 return <section aria-label="Choose electric vehicle" className="flex-1 min-h-0 overflow-y-auto px-4 md:px-6 py-4 text-[#EDF1FF] space-y-4">
  <header className="flex items-center gap-3"><button aria-label="Go back" onClick={back} className="p-2.5 rounded-xl border border-white/10"><ArrowLeft size={17}/></button><div><p className="text-xs uppercase text-emerald-300 tracking-wider">Personalize your garage</p><h1 className="text-xl md:text-2xl font-bold">Choose your electric vehicle</h1></div></header>
  <VehiclePicker selectedId={selected?.id} onPick={setSelected}/>
  {selected&&<div className="rounded-xl border border-emerald-400/25 bg-emerald-400/5 p-3 flex items-center gap-3"><Battery size={18} className="shrink-0 text-emerald-300"/><p className="text-xs">{vehicleLabel(selected)} selected. Your trip planner will use these editable assumptions.</p></div>}
  <div className="sticky bottom-0 z-10 flex gap-2 bg-[#0B1220] py-3 border-t border-white/10"><button onClick={()=>next(selected?asGarageVehicle(selected):undefined)} disabled={!selected} className="flex-1 bg-[#00E09A] text-[#020F08] rounded-xl py-3 text-sm font-bold disabled:opacity-40">Continue</button><button onClick={()=>next()} className="px-3 py-2 text-sm text-slate-300 border border-white/10 rounded-xl">Skip for now</button></div>
 </section>
}
