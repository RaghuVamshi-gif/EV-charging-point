// All values come from stored, simulated history. Costs remain in the simulator's
// USD units; INR route-budget estimates are deliberately not added to them.
export function monthlyAnalytics(sessions,now=new Date(),months=6){
 const finish=new Date(now.getFullYear(),now.getMonth()+1,1);
 const buckets=Array.from({length:months},(_,i)=>{
  const d=new Date(now.getFullYear(),now.getMonth()-months+1+i,1);
  return {key:d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0"),label:d.toLocaleDateString("en-IN",{month:"short"}),year:d.getFullYear(),month:d.getMonth(),sessions:0,kwh:0,cost:0,minutes:0};
 });
 for(const session of sessions||[]){
  if(!session||session.simulated!==true)continue;
  const d=new Date(session.date);if(!Number.isFinite(d.getTime())||d>=finish)continue;
  const row=buckets.find(b=>b.year===d.getFullYear()&&b.month===d.getMonth());if(!row)continue;
  const values=[session.kwh,session.cost,session.minutes];if(!values.every(v=>Number.isFinite(v)&&v>=0))continue;
  row.sessions++;row.kwh+=session.kwh;row.cost+=session.cost;row.minutes+=session.minutes;
 }
 return buckets;
}
