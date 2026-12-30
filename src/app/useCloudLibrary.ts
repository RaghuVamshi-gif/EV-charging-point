import {useEffect,useRef,useState} from "react";
import {cloud} from "./cloudClient";
import {fetchLibrary,persistLibrary} from "./cloudLibrary.mjs";
import {emptyGarage} from "./garage.mjs";
import type {User} from "@supabase/supabase-js";

const initialRecovery=()=>{try{return new URLSearchParams(window.location.hash.slice(1)).get("type")==="recovery"||sessionStorage.getItem("voltline-recovery")==="1"}catch{return false}};
export function useCloudLibrary(){
 const [recovering,setRecovering]=useState(initialRecovery);
 function markRecovery(value:boolean){setRecovering(value);try{if(value)sessionStorage.setItem("voltline-recovery","1");else sessionStorage.removeItem("voltline-recovery")}catch{}}
 const [user,setUser]=useState<User|null>(null),[authChecking,setAuthChecking]=useState(Boolean(cloud));
 const [profile,setProfile]=useState<any>(null),[phase,setPhase]=useState("guest"),[message,setMessage]=useState(""),[attempt,setAttempt]=useState(0);
 const account=useRef<string|null>(null),revision=useRef(0),savedSignature=useRef(""),blocked=useRef(false),queue=useRef<Promise<void>>(Promise.resolve());
 useEffect(()=>{
  if(!cloud)return;
  let live=true,request=0;
  const verify=(candidateId:string|null)=>{
   const seq=++request;
   if(candidateId===null){account.current=null;setUser(null);setProfile(null);setPhase("guest");setMessage("");setAuthChecking(false);return;}
   void cloud!.auth.getUser().then(({data,error})=>{
    if(!live||seq!==request)return;
    if(error||!data.user||data.user.id!==candidateId){account.current=null;setUser(null);setProfile(null);setPhase("guest");setMessage("Could not verify the account session. Please sign in again.");setAuthChecking(false);return}
    account.current=data.user.id;setUser(data.user);setAuthChecking(false);
   }).catch(()=>{if(live&&seq===request){account.current=null;setUser(null);setProfile(null);setPhase("guest");setMessage("Account service is temporarily unavailable. Please try signing in again.");setAuthChecking(false)}});
  };
  // Defer work out of the auth listener to avoid holding the SDK's auth lock.
  const {data:{subscription}}=cloud.auth.onAuthStateChange((event,session)=>{setTimeout(()=>{if(live){if(event==="PASSWORD_RECOVERY")markRecovery(true);if(event==="SIGNED_OUT")markRecovery(false);verify(session?.user?.id||null)}},0)});
  return ()=>{live=false;request++;subscription.unsubscribe();};
 },[]);
 useEffect(()=>{
  if(!user||!cloud||recovering)return;
  const id=user.id;let live=true;setProfile(null);setPhase("loading");setMessage("");blocked.current=false;revision.current=0;savedSignature.current="";queue.current=Promise.resolve();
  fetchLibrary(cloud,id).then(({garage,revision:r})=>{
    if(!live||account.current!==id)return;
    revision.current=r;savedSignature.current=JSON.stringify(garage);setProfile({id,garage});setPhase("synced");setMessage("");
  }).catch(e=>{if(live&&account.current===id){setPhase("load-error");setMessage(e.message)}});
  return()=>{live=false};
 },[user?.id,attempt,recovering]);
 function update(fn:any){
  if(user)setProfile((old:any)=>old?.id===user.id?{...old,garage:typeof fn==="function"?fn(old.garage):fn}:old);
 }
 useEffect(()=>{
  if(!cloud||!user||recovering||profile?.id!==user.id||blocked.current)return;
  const signature=JSON.stringify(profile.garage);
  if(signature===savedSignature.current)return;
  const id=user.id,garage=profile.garage;
  setPhase("saving");
  const timer=setTimeout(()=>{
   queue.current=queue.current.catch(()=>{}).then(async()=>{
    if(account.current!==id||blocked.current||signature===savedSignature.current)return;
    try{
      const next=await persistLibrary(cloud!,id,garage,revision.current);
      if(account.current!==id)return;
      revision.current=next;savedSignature.current=signature;setPhase("synced");setMessage("");
    }catch(e:any){if(account.current===id){blocked.current=true;setPhase("save-error");setMessage(e.message)}}
   });
  },400);
  return()=>clearTimeout(timer);
 },[profile,user?.id,recovering]);
 async function signOut(){
  if(!cloud)return;
  if(user&&profile&&JSON.stringify(profile.garage)!==savedSignature.current){
   setMessage("Wait for cloud saving to finish or reload your account data before signing out.");return;
  }
  const {error}=await cloud.auth.signOut();
  if(error)setMessage(error.message);
 }
 const reload=()=>{if(user)setAttempt(x=>x+1)};
 async function finishRecovery(){if(cloud){const {error}=await cloud.auth.signOut();if(error)throw error;}markRecovery(false);}
 return {user,authChecking,recovering,finishRecovery,profile,phase,message,update,signOut,reload,ready:Boolean(user&&profile?.id===user.id),garage:profile?.garage||emptyGarage()};
}
