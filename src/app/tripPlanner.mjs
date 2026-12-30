// Pure, deterministic energy and charging-stop projection for a distance-only demo.
export const defaults = {
  distance:570, capacity:60, consumption:18, start:85, reserve:15,
  target:80, power:50, rate:18, speed:70,
};
export function planTrip(input) {
  const n=Object.fromEntries(Object.keys(defaults).map(key=>[key,Number(input[key])]));
  const limits={distance:[1,3000],capacity:[2,150],consumption:[2,35],start:[5,100],reserve:[5,40],target:[20,100],power:[0.3,350],rate:[0,100],speed:[10,120]};
  for(const [key,[min,max]] of Object.entries(limits)){
    if(!Number.isFinite(n[key])||n[key]<min||n[key]>max) throw Error(key+" must be between "+min+" and "+max+".");
  }
  if(n.start<n.reserve) throw Error("Starting charge must be at least the reserve.");
  if(n.target<=n.reserve) throw Error("Charge target must be above the reserve.");
  const kwhPerKm=n.consumption/100;
  const buffer=n.capacity*n.reserve/100;
  let energy=n.capacity*n.start/100, position=0, gridEnergy=0, chargingHours=0;
  const stops=[];
  const initialRange=Math.max(0,(energy-buffer)/kwhPerKm);
  const efficiency=0.9;
  while(n.distance-position>(energy-buffer)/kwhPerKm+1e-7) {
    if(stops.length>=50) throw Error("This setup requires too many stops. Increase the battery or charge target, or shorten the route.");
    const leg=Math.max(0,(energy-buffer)/kwhPerKm);
    position+=leg;energy=buffer;
    // No need to exceed the target or charge more than needed to reach the destination with reserve.
    const required=buffer+(n.distance-position)*kwhPerKm;
    const targetEnergy=Math.min(n.capacity*n.target/100,required);
    const added=targetEnergy-energy;
    if(added<1e-8) throw Error("This trip cannot be completed with the chosen charge target.");
    const supplied=added/efficiency;
    const hours=supplied/n.power;
    gridEnergy+=supplied;chargingHours+=hours;
    stops.push({km:position,arrival:n.reserve,departure:targetEnergy/n.capacity*100,kwh:added,minutes:hours*60,cost:supplied*n.rate});
    energy=targetEnergy;
  }
  const destination=(energy-(n.distance-position)*kwhPerKm)/n.capacity*100;
  return {initialRange,energy:n.distance*kwhPerKm,destination,stops,gridEnergy,chargingHours,driveHours:n.distance/n.speed,totalHours:n.distance/n.speed+chargingHours,cost:gridEnergy*n.rate};
}
