import {useState} from "react";
import {Zap,ArrowRight,MapPin,Navigation2,ShieldCheck,Eye,EyeOff,Mail,User,Lock,Car,CheckCircle} from "lucide-react";
export default function Welcome({next,demo,cloudAccount}:{next:()=>void;demo:()=>void;cloudAccount?:(mode:"signup"|"login")=>void}){
 const [tab,setTab]=useState<"signup"|"login">("signup"),[name,setName]=useState(""),[email,setEmail]=useState(""),[pass,setPass]=useState(""),[show,setShow]=useState(false);
 const valid=/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())&&pass.length>=6&&(tab==="login"||name.trim().length>=2);
 const inputClass="w-full rounded-xl border border-white/10 bg-[#0A1322] px-3 py-3 pl-10 text-sm text-white outline-none focus:border-emerald-400";
 return <section aria-label="Voltline welcome screen" className="flex-1 min-h-0 overflow-y-auto text-[#EDF1FF]">
   <div className="min-h-full grid md:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
    <div className="relative overflow-hidden flex flex-col justify-between bg-gradient-to-br from-[#0d2924] via-[#102335] to-[#08101c] p-6 md:p-9">
     <div className="absolute pointer-events-none rounded-full h-72 w-72 border-[36px] border-emerald-400/5 -right-24 -top-16"/>
     <div className="relative">
      <div className="inline-flex items-center gap-2 text-xs text-emerald-300 border border-emerald-400/25 rounded-full px-3 py-1.5"><Zap size={14} fill="currentColor"/> THE EV EXPERIENCE</div>
      <h1 className="mt-5 text-3xl md:text-5xl font-bold leading-[1.06]" style={{fontFamily:"'Chakra Petch',sans-serif"}}>Charge smarter.<br/><span className="text-[#00E09A]">Go farther.</span></h1>
      <p className="text-sm md:text-base text-slate-300 mt-3 max-w-sm">Your EV companion for charger discovery, intelligent trip estimates and a personal charging dashboard.</p>
     </div>
     <div className="relative my-6 md:my-9 h-24 md:h-48 rounded-2xl border border-emerald-400/15 bg-[#0A1723]/80 overflow-hidden">
      <svg className="absolute inset-0 w-full h-full" viewBox="0 0 340 155" preserveAspectRatio="xMidYMid slice"><defs><pattern id="welcome-grid" width="30" height="30" patternUnits="userSpaceOnUse"><path d="M30 0H0V30" fill="none" stroke="#476886" strokeOpacity=".27"/></pattern><linearGradient id="welcome-route"><stop stopColor="#00e09a"/><stop offset="1" stopColor="#57a2ff"/></linearGradient></defs><rect width="340" height="155" fill="url(#welcome-grid)"/><path d="M-10 116 Q80 88 112 101 T204 63 T350 21" fill="none" stroke="#213952" strokeWidth="20" opacity=".8"/><path d="M-10 116 Q80 88 112 101 T204 63 T350 21" fill="none" stroke="url(#welcome-route)" strokeWidth="4" strokeLinecap="round" strokeDasharray="7 5"/><circle cx="104" cy="100" r="10" fill="#00e09a" stroke="#d9fff4" strokeWidth="2"/><circle cx="206" cy="63" r="9" fill="#00e09a" stroke="#d9fff4" strokeWidth="2"/><circle cx="304" cy="28" r="7" fill="#ffb84c" stroke="#fff" strokeWidth="2"/></svg>
      <div className="absolute left-3 top-3 text-xs text-white bg-[#0A1322]/90 rounded-lg p-2 flex gap-2 items-center"><Car size={16} className="text-emerald-300"/> Plan your next journey</div>
     </div>
     <div className="grid grid-cols-3 gap-2 relative">
      {[["Real map",MapPin],["Trip planner",Navigation2],["Demo mode",ShieldCheck]].map(([label,Icon]:any)=><div key={label} className="rounded-xl bg-white/5 p-2 md:p-3 border border-white/10"><Icon size={17} className="text-emerald-300"/><p className="text-[10px] md:text-xs text-slate-300 mt-1">{label}</p></div>)}
     </div>
    </div>
    <div className="p-5 md:p-8 flex flex-col justify-center bg-[#070b15]">
     <p className="text-xs text-emerald-300 tracking-widest uppercase font-semibold">Get started</p>
     <h2 className="text-2xl font-bold mt-1">{cloudAccount?"Welcome to Voltline":tab==="signup"?"Create your demo profile":"Preview sign in"}</h2>
     <p className="text-xs text-slate-400 mt-2">Explore instantly, or preview the onboarding flow with sample information.</p>
     {cloudAccount&&<><button onClick={()=>cloudAccount("signup")} className="mt-5 rounded-xl bg-[#00E09A] text-[#020f08] font-bold text-sm py-3.5 flex items-center justify-center gap-2"><ShieldCheck size={16}/>Create a real account</button><button onClick={()=>cloudAccount("login")} className="mt-2 rounded-xl border border-emerald-400/35 text-emerald-300 font-semibold text-sm py-3 flex items-center justify-center gap-2">Sign in to your account</button></>}
     <button onClick={demo} className="mt-3 rounded-xl border border-emerald-400/30 text-emerald-300 font-bold text-sm py-3.5 flex items-center justify-center gap-2">Try Demo <ArrowRight size={17}/></button>
     <div className="flex gap-2 items-center text-[11px] text-slate-400 my-4"><span className="h-px flex-1 bg-white/10"/>Optional onboarding preview<span className="h-px flex-1 bg-white/10"/></div>
     <div className="bg-white/5 border border-white/5 p-1 rounded-xl flex"><button aria-pressed={tab==="signup"} onClick={()=>setTab("signup")} className={"flex-1 text-sm py-2 rounded-lg "+(tab==="signup"?"bg-emerald-400/15 text-emerald-300 font-semibold":"text-slate-400")}>Demo Sign Up</button><button aria-pressed={tab==="login"} onClick={()=>setTab("login")} className={"flex-1 text-sm py-2 rounded-lg "+(tab==="login"?"bg-emerald-400/15 text-emerald-300 font-semibold":"text-slate-400")}>Demo Log In</button></div>
     <form aria-label="Demo onboarding" onSubmit={e=>{e.preventDefault();if(valid)next()}} className="flex flex-col gap-3 mt-4">
      {tab==="signup"&&<label className="text-xs text-slate-300">Full name<div className="relative mt-1"><User size={16} className="absolute left-3 top-3.5 text-slate-400"/><input className={inputClass} aria-label="Full Name" value={name} onChange={e=>setName(e.target.value)} placeholder="Demo Driver" autoComplete="off"/></div></label>}
      <label className="text-xs text-slate-300">Email address<div className="relative mt-1"><Mail size={16} className="absolute left-3 top-3.5 text-slate-400"/><input className={inputClass} aria-label="Email Address" type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="driver@example.invalid" autoComplete="off"/></div></label>
      <label className="text-xs text-slate-300">Sample password<div className="relative mt-1"><Lock size={16} className="absolute left-3 top-3.5 text-slate-400"/><input className={inputClass+" pr-11"} aria-label="Password" type={show?"text":"password"} value={pass} onChange={e=>setPass(e.target.value)} placeholder="At least 6 characters" autoComplete="new-password"/><button type="button" aria-label={show?"Hide password":"Show password"} onClick={()=>setShow(!show)} className="absolute right-3 top-3.5 text-slate-400">{show?<EyeOff size={16}/>:<Eye size={16}/>}</button></div></label>
      <button type="button" onClick={()=>{setName("Demo Driver");setEmail("driver@example.invalid");setPass("demo1234")}} className="text-xs text-emerald-300 text-left">Fill sample details</button>
      <div className="flex gap-2 p-2.5 rounded-xl border border-emerald-400/15 bg-emerald-400/5 text-[11px] text-slate-300"><ShieldCheck size={16} className="shrink-0 text-emerald-300"/>Demo only. No account is created and no password is stored. Use fictional information.</div>
      <button type="submit" disabled={!valid} className="rounded-xl py-3.5 border border-emerald-400/30 text-sm font-semibold text-emerald-300 disabled:opacity-40 disabled:cursor-not-allowed">{tab==="signup"?"Preview Sign Up":"Preview Sign In"}</button>
     </form>
    </div>
   </div>
 </section>
}
