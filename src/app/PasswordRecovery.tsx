import {useState} from "react";
import {ShieldCheck,Lock} from "lucide-react";
import {cloud} from "./cloudClient";
export default function PasswordRecovery({verified,onCancel,onDone}:{verified:boolean;onCancel:()=>Promise<void>;onDone:()=>Promise<void>}){
 const [password,setPassword]=useState(""),[confirmation,setConfirmation]=useState(""),[busy,setBusy]=useState(false),[error,setError]=useState("");
 const valid=verified&&password.length>=8&&password===confirmation&&!busy;
 async function reset(e:React.FormEvent){
  e.preventDefault();if(!valid||!cloud)return;setBusy(true);setError("");
  try{const {error}=await cloud.auth.updateUser({password});if(error)throw error;setPassword("");setConfirmation("");await onDone()}catch(e:any){setError(e.message||"Unable to reset password. Request a new link.")}finally{setBusy(false)}
 }
 return <section aria-label="Password recovery" className="p-6 flex flex-col gap-4 overflow-auto text-white">
  <ShieldCheck size={30} className="text-emerald-300"/><h1 className="text-2xl font-bold">Choose a new password</h1>
  {verified?<><p className="text-xs text-slate-300">Your recovery session is verified. Enter a new password, then sign in again.</p><form onSubmit={reset} className="space-y-3">
  <label className="block text-xs">New password (at least 8 characters)<input aria-label="New password" type="password" required minLength={8} autoComplete="new-password" value={password} onChange={e=>setPassword(e.target.value)} className="w-full mt-1 bg-[#0A1322] rounded-xl border border-white/10 p-3"/></label>
  <label className="block text-xs">Confirm new password<input aria-label="Confirm new password" type="password" required minLength={8} autoComplete="new-password" value={confirmation} onChange={e=>setConfirmation(e.target.value)} className="w-full mt-1 bg-[#0A1322] rounded-xl border border-white/10 p-3"/></label>
  {confirmation&&password!==confirmation&&<p className="text-xs text-amber-300">Passwords do not match.</p>}
  <button type="submit" disabled={!valid} className="bg-[#00E09A] text-[#020F08] rounded-xl w-full py-3 font-semibold disabled:opacity-50">Save new password</button></form></>:<p role="alert" className="text-xs text-amber-300">The recovery link is invalid or expired. Return to sign in and request another link.</p>}
  {error&&<p role="alert" className="text-xs text-red-300">{error}</p>}
  <button onClick={()=>{void onCancel().catch(e=>setError(e.message||"Unable to cancel recovery. Try again."))}} disabled={busy} className="border border-emerald-400/30 rounded-xl p-3 text-emerald-300">Cancel recovery</button>
 </section>
}
