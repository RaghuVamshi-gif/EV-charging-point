import {useMemo,useState} from "react";
import {ChartNoAxesCombined,Zap,IndianRupee,Clock} from "lucide-react";
import {monthlyAnalytics} from "./monthlyAnalytics.mjs";
export default function ChargingAnalytics({sessions}:{sessions:any[]}){
 const rows=useMemo(()=>monthlyAnalytics(sessions),[sessions]);
 const [metric,setMetric]=useState<"kwh"|"cost"|"sessions">("kwh");
 const max=Math.max(1,...rows.map(r=>r[metric]));
 const m=rows[rows.length-1];
 const number=(v:number)=>metric==="cost"?"$"+v.toFixed(2):metric==="kwh"?v.toFixed(1)+" kWh":String(v);
 return <section aria-label="Charging analytics" className="rounded-2xl border border-white/10 bg-[#0E1728] p-4 mt-4">
  <div className="flex flex-wrap justify-between items-center gap-2"><div><h2 className="font-semibold flex gap-2 items-center"><ChartNoAxesCombined size={17} className="text-emerald-300"/>Charging analytics</h2><p className="text-[11px] text-slate-400 mt-1">Your last six months of simulated sessions. No real charges.</p></div><div className="flex rounded-xl border border-white/10 p-1 gap-1">
  {([["kwh","Energy"],["cost","Spend"],["sessions","Sessions"]] as const).map(([id,label])=><button key={id} onClick={()=>setMetric(id)} aria-pressed={metric===id} className={"text-xs rounded-lg px-3 py-2 "+(metric===id?"bg-emerald-400/15 text-emerald-300":"text-slate-400")}>{label}</button>)}</div></div>
  <div className="grid grid-cols-3 gap-2 my-4">
   {[["This month",m.sessions+" sessions"],["Demo energy",m.kwh.toFixed(1)+" kWh"],["Demo spend (USD)","$"+m.cost.toFixed(2)]].map(([label,value])=><div key={label} className="rounded-xl bg-[#08111d] p-2 md:p-3"><p className="text-[10px] text-slate-400">{label}</p><strong className="text-sm text-emerald-300 block mt-1">{value}</strong></div>)}
  </div>
  <div role="img" aria-label={rows.map(r=>r.label+" "+number(r[metric])).join(", ")} className="grid grid-cols-6 items-end gap-2 h-[150px] border-b border-white/10 pt-3">
   {rows.map(r=><div key={r.key} className="flex flex-col h-full justify-end items-center min-w-0"><span className="text-[10px] text-slate-300 whitespace-nowrap">{number(r[metric])}</span><div className="w-full max-w-12 rounded-t-md bg-emerald-400/75 mt-1" style={{height:Math.max(r[metric]>0?4:1,r[metric]/max*94)}}/><span className="text-[10px] text-slate-400 mt-1 pb-1">{r.label}</span></div>)}</div>
  {!rows.some(r=>r.sessions)&&<p className="text-xs text-slate-400 text-center mt-3">No demo charging sessions yet. Complete a simulation to populate the chart.</p>}
 </section>
}
