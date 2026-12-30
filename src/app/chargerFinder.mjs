import {haversine} from "./routePlanner.mjs";
import {parseStationResponse,cityPoints} from "./customRoutes.mjs";
export const cities=[
 {id:"bengaluru",name:"Bengaluru",lat:12.9716,lon:77.5946},
 {id:"hyderabad",name:"Hyderabad",lat:17.385,lon:78.4867},
 {id:"mysuru",name:"Mysuru",lat:12.2958,lon:76.6394},
 ...cityPoints.filter(c=>!["bengaluru","hyderabad","mysuru"].includes(c.id)),
];
export function findChargers(stations,{city="bengaluru",query="",radius=30,access="all",connector="all",namedOnly=false}={}){
 const selected=cities.find(c=>c.id===city);
 const needle=query.trim().toLowerCase();
 return stations.filter(s=>s.access!=="private"&&s.access!=="no")
 .map(s=>({...s,distance:selected?haversine([selected.lon,selected.lat],[s.lon,s.lat]):null}))
 .filter(s=>(s.distance===null||s.distance<=radius)&&(!namedOnly||s.name!=="Mapped EV charging station")&&(!needle||(s.name+" "+(s.operator||"")+" "+(s.socket||[]).join(" ")).toLowerCase().includes(needle))&&
 (access==="all"||(access==="public"&&["yes","public","permissive"].includes(s.access))||(access==="unknown"&&s.access==="unknown"))&&
 (connector==="all"||(connector==="known"&&s.socket?.length>0)||(connector==="unknown"&&!s.socket?.length)))
 .sort((a,b)=>(a.distance??0)-(b.distance??0)||a.name.localeCompare(b.name));
}
export const accessLabel=s=>["yes","public","permissive"].includes(s)?"Mapped public access":s==="customers"?"Customer access listed":s==="unknown"?"Access not recorded":"Access: "+s;

export async function refreshCityStations(city,signal,fetcher=fetch){const c=cities.find(x=>x.id===city);if(!c)throw Error("Select one city to refresh its mapped stations.");const query='[out:json][timeout:20];nwr["amenity"="charging_station"](around:25000,'+c.lat+','+c.lon+');out center;';const response=await fetcher("https://overpass-api.de/api/interpreter?"+new URLSearchParams({data:query}),{signal,headers:{Accept:"application/json"}});if(!response.ok)throw Error("Mapped station service is temporarily unavailable.");return parseStationResponse(await response.json());}
