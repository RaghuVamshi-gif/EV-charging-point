// Browser-local, versioned data. No authentication or payment credentials are stored.
export const GARAGE_KEY="voltline-garage-v1";
export const emptyGarage=()=>({version:1,vehicles:[],activeVehicleId:null,favorites:[],trips:[],sessions:[]});
export const newId=()=>globalThis.crypto?.randomUUID?.()??(Date.now()+"-"+Math.random().toString(36).slice(2));
export function loadGarage(storage) {
  try {
    const x=JSON.parse(storage.getItem(GARAGE_KEY)||"null");
    if(x?.version!==1||!["vehicles","favorites","trips","sessions"].every(k=>Array.isArray(x[k])))return emptyGarage();
    return x;
  }catch{return emptyGarage()}
}
export function saveGarage(storage,garage){try{storage.setItem(GARAGE_KEY,JSON.stringify(garage));return true}catch{return false}}
export function saveVehicle(garage,input){
  const name=String(input.name||"").trim(),capacity=Number(input.capacity),consumption=Number(input.consumption);
  if(!name||name.length>50||!Number.isFinite(capacity)||capacity<2||capacity>150||!Number.isFinite(consumption)||consumption<2||consumption>35)
    throw Error("Enter a vehicle name, battery from 2–150 kWh and consumption from 2–35 kWh/100 km.");
  const category=input.category==="Scooter"?"Scooter":"Car";const power=Number(input.power||(category==="Scooter"?.7:40));if(!Number.isFinite(power)||power<.3||power>350)throw Error("Average charging power must be between 0.3 and 350 kW.");const vehicle={id:input.id||newId(),name,capacity,consumption,connector:String(input.connector||"Unknown"),category,power,catalogId:input.catalogId||null,source:input.source||null};
  return {...garage,vehicles:[vehicle,...garage.vehicles.filter(v=>v.id!==vehicle.id)].slice(0,20),activeVehicleId:vehicle.id};
}
export function removeVehicle(garage,id){
  const vehicles=garage.vehicles.filter(v=>v.id!==id);
  return {...garage,vehicles,activeVehicleId:garage.activeVehicleId===id?(vehicles[0]?.id||null):garage.activeVehicleId};
}
export function selectVehicle(garage,id){return garage.vehicles.some(v=>v.id===id)?{...garage,activeVehicleId:id}:garage}
export function toggleFavorite(garage,station){
  if(garage.favorites.some(f=>f.id===station.id))return {...garage,favorites:garage.favorites.filter(f=>f.id!==station.id)};
  const coords=Number.isFinite(station.lat)&&Number.isFinite(station.lon)&&Math.abs(station.lat)<=90&&Math.abs(station.lon)<=180?{lat:station.lat,lon:station.lon}:{};
  const source=typeof station.source==="string"&&station.source.startsWith("https://www.openstreetmap.org/")?station.source:null;
  return {...garage,favorites:[{id:String(station.id),name:String(station.name),source,...coords,access:String(station.access||"unknown")} ,...garage.favorites].slice(0,100)};
}
export function rememberTrip(garage,trip){
  const key=JSON.stringify([trip.kind,trip.route,trip.distance,trip.settings]);
  const record={...trip,id:key,date:new Date().toISOString()};
  return {...garage,trips:[record,...garage.trips.filter(t=>t.id!==key)].slice(0,30)};
}
export function rememberSession(garage,session){
  if(garage.sessions.some(x=>x.id===session.id))return garage;
  if(!Number.isFinite(session.kwh)||session.kwh<0||!Number.isFinite(session.cost)||session.cost<0)return garage;
  return {...garage,sessions:[{...session,date:new Date().toISOString(),simulated:true},...garage.sessions].slice(0,50)};
}
export function summary(garage){
  return {vehicles:garage.vehicles.length,favorites:garage.favorites.length,trips:garage.trips.length,sessions:garage.sessions.length,energy:garage.sessions.reduce((n,s)=>n+s.kwh,0),spend:garage.sessions.reduce((n,s)=>n+s.cost,0)};
}
