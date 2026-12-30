import {useState} from "react";
import {cloud} from "./cloudClient";
import {ShieldCheck,ArrowLeft,Mail,Lock,Eye,EyeOff} from "lucide-react";
export default function CloudAccount({back,initialMode="signup",initialNotice=""}:{back:()=>void;initialMode?:"signup"|"login";initialNotice?:string}){
 const [tab,setTab]=useState<"signup"|"login">(initialMode),[email,setEmail]=useState(""),[password,setPassword]=useState(""),[show,setShow]=useState(false),[loading,setLoading]=useState(false),[error,setError]=useState(""),[notice,setNotice]=useState(initialNotice),[forgot,setForgot]=useState(false);
 const emailValid=/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
 const valid=emailValid&&(forgot||(tab==="signup"?password.length>=8:password.length>0));
 async function submit(e:React.FormEvent){
  e.preventDefault();if(!cloud||!valid||loading)return;setLoading(true);setError("");setNotice("");
  try{
   if(forgot){const {error}=await cloud.auth.resetPasswordForEmail(email.trim(),{redirectTo:window.location.origin});if(error)throw error;setNotice("If an eligible account exists, a reset link will be sent. Check your inbox and spam, then open the link to choose a new password.");return;}
   const response=tab==="signup"?await cloud.auth.signUp({email:email.trim(),password,options:{emailRedirectTo:window.location.origin}}):await cloud.auth.signInWithPassword({email:email.trim(),password});
   if(response.error)throw response.error;
   setPassword("");
   if(tab==="signup"&&!response.data.session){setTab("login");setNotice("If your address is eligible, check your email for the confirmation link. Once confirmed, sign in below using your original password. If you already verified your address, you can sign in now.");}
   else setNotice("Signed in. Loading your private dashboard…");
  }catch(e:any){const code=e.code||"";setError(code==="email_not_confirmed"?"Your email has not been confirmed. Open the confirmation email first, then try again.":code==="invalid_credentials"?"Email or password is incorrect. Use the same address and password you registered with.":code==="email_address_invalid"?"This email address cannot be used for registration. Check the spelling and use a real email address.":code==="over_email_send_rate_limit"?"Too many confirmation requests. Please wait before trying again.":e.message||"Account request failed. Please try again.")}finally{setLoading(false)}
 }
 return <section aria-label="Voltline cloud account" className="flex-1 min-h-0 overflow-y-auto p-6 md:p-9 flex flex-col gap-4 text-[#EDF1FF]">
  <button onClick={back} className="flex text-xs items-center gap-2 text-emerald-300"><ArrowLeft size={16}/> Back to demo</button>
  <div className="rounded-2xl p-4 bg-gradient-to-br from-[#102d24] to-[#0E1728] border border-emerald-400/20"><ShieldCheck size={29} className="text-emerald-300"/><h1 className="text-2xl font-bold mt-3">Your Voltline account</h1><p className="text-xs text-slate-300 mt-2">Sync your personal vehicles, favourite chargers, saved trips and demo history across devices. Demo guest data stays separate.</p></div>
  <div className="flex bg-white/5 border border-white/10 rounded-xl p-1"><button onClick={()=>{setForgot(false);setTab("signup");setPassword("");setShow(false);setNotice("");setError("")}} aria-pressed={tab==="signup"} className={"flex-1 rounded-lg py-2 text-sm "+(tab==="signup"?"bg-emerald-400/10 text-emerald-300":"text-slate-400")}>Create account</button><button onClick={()=>{setForgot(false);setTab("login");setPassword("");setShow(false);setNotice("");setError("")}} aria-pressed={tab==="login"} className={"flex-1 rounded-lg py-2 text-sm "+(tab==="login"?"bg-emerald-400/10 text-emerald-300":"text-slate-400")}>Sign in</button></div>
  <form onSubmit={submit} className="space-y-4">
   <label className="block text-xs text-slate-300">Email address<div className="relative mt-1"><Mail size={16} className="absolute left-3 top-3.5 text-slate-400"/><input required aria-label="Account email" type="email" autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)} className="w-full rounded-xl bg-[#0A1322] border border-white/10 py-3 pl-10 pr-3 text-white text-sm"/></div></label>
   {!forgot&&<label className="block text-xs text-slate-300">{tab==="signup"?"Password (at least 8 characters)":"Password"}<div className="relative mt-1"><Lock size={16} className="absolute left-3 top-3.5 text-slate-400"/><input required aria-label="Account password" type={show?"text":"password"} minLength={tab==="signup"?8:undefined} autoComplete={tab==="signup"?"new-password":"current-password"} value={password} onChange={e=>setPassword(e.target.value)} className="w-full rounded-xl bg-[#0A1322] border border-white/10 py-3 pl-10 pr-10 text-white text-sm"/><button type="button" aria-label={show?"Hide password":"Show password"} onClick={()=>setShow(!show)} className="absolute right-3 top-3.5 text-slate-400">{show?<EyeOff size={16}/>:<Eye size={16}/>}</button></div></label>}
   {tab==="login"&&<button type="button" onClick={()=>{setForgot(!forgot);setNotice("");setError("");setPassword("")}} className="text-xs text-emerald-300 underline">{forgot?"Back to sign in":"Forgot password?"}</button>}
   {error&&<p role="alert" className="rounded-xl bg-red-400/10 text-red-300 p-3 text-xs">{error}</p>}
   {notice&&<p role="status" className="rounded-xl bg-emerald-400/10 text-emerald-300 p-3 text-xs">{notice}</p>}
   <button type="submit" disabled={!valid||loading} className="w-full bg-[#00E09A] text-[#020F08] rounded-xl py-3.5 text-sm font-bold disabled:opacity-50">{loading?"Please wait.":forgot?"Send password reset link":tab==="signup"?"Create my Voltline account":"Sign in to Voltline"}</button>
  </form>
  <p className="text-[11px] leading-relaxed text-slate-400">Account authentication uses Supabase. Passwords are sent only to the configured authentication service; they aren't stored in your library. Map and charging features remain a portfolio demo; no real payment takes place.</p>
 </section>
}
