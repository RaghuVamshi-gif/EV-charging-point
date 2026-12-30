// Public city-centre presets, deliberately not personal addresses. Custom coords allowed within India.
export const cityPoints=[
 {id:"bengaluru",name:"Bengaluru",lat:12.9716,lon:77.5946},
 {id:"mysuru",name:"Mysuru",lat:12.2958,lon:76.6394},
 {id:"hyderabad",name:"Hyderabad",lat:17.3850,lon:78.4867},
 {id:"chennai",name:"Chennai",lat:13.0827,lon:80.2707},
 {id:"coimbatore",name:"Coimbatore",lat:11.0168,lon:76.9558},
 {id:"mangaluru",name:"Mangaluru",lat:12.9141,lon:74.8560},
 {id:"pune",name:"Pune",lat:18.5204,lon:73.8567},
 {id:"mumbai",name:"Mumbai",lat:19.0760,lon:72.8777},
 {id:"vijayawada",name:"Vijayawada",lat:16.5062,lon:80.6480},
 {id:"visakhapatnam",name:"Visakhapatnam",lat:17.6868,lon:83.2185},
 {id:"kochi",name:"Kochi",lat:9.9312,lon:76.2673},
 {id:"delhi",name:"Delhi",lat:28.6139,lon:77.2090},
];
export function endpoint(id,lat,lon){
 const city=cityPoints.find(c=>c.id===id);if(city)return city;
 if(id!=="custom"||String(lat).trim()===""||String(lon).trim()==="")throw Error("Enter both custom coordinates.");
 lat=Number(lat);lon=Number(lon);
 if(!Number.isFinite(lat)||!Number.isFinite(lon)||lat<6||lat>37||lon<68||lon>98)throw Error("Use valid coordinates within the supported India region.");
 return {id:"custom",name:"Custom point ("+lat.toFixed(3)+", "+lon.toFixed(3)+")",lat,lon};
}
export function routeURL(start,end){
 if(Math.abs(start.lat-end.lat)<0.0001&&Math.abs(start.lon-end.lon)<0.0001)throw Error("Choose different start and destination points.");
 return "https://router.project-osrm.org/route/v1/driving/"+start.lon+","+start.lat+";"+end.lon+","+end.lat+"?overview=full&geometries=geojson&steps=false";
}
export function parseRoadRoute(doc,start,end){
 const r=doc?.routes?.[0];
 if(doc?.code!=="Ok"||!r||!Number.isFinite(r.distance)||r.distance<100||!Number.isFinite(r.duration)||!Array.isArray(r.geometry?.coordinates)||r.geometry.coordinates.length<2||!r.geometry.coordinates.every(c=>Array.isArray(c)&&Number.isFinite(c[0])&&Number.isFinite(c[1])))throw Error("No valid road route was returned for those points.");
 if(r.distance>1600000)throw Error("The demo supports road routes up to 1,600 km. Choose closer endpoints.");
 return {id:"custom",label:start.name+" to "+end.name,distance:r.distance/1000,duration:r.duration/3600,coordinates:r.geometry.coordinates,source:"OSRM"};
}
export function corridorQuery(route){
 const coords=route.coordinates;const step=Math.max(1,Math.ceil(coords.length/70));
 const points=coords.filter((_,i)=>i%step===0);if(points[points.length-1]!==coords[coords.length-1])points.push(coords[coords.length-1]);
 const pairs=points.flatMap(([lon,lat])=>[lat.toFixed(5),lon.toFixed(5)]).join(",");
 return '[out:json][timeout:22];nwr["amenity"="charging_station"](around:8000,'+pairs+');out center;';
}
export function parseStationResponse(doc){
 if(!Array.isArray(doc?.elements))throw Error("The mapped charger service did not provide station data.");
 return doc.elements.flatMap(e=>{
 const tags=e.tags||{},point=e.center||e;
 if(!Number.isFinite(point.lat)||!Number.isFinite(point.lon)||["private","no"].includes(tags.access))return [];
 return [{id:e.type+"/"+e.id,lat:point.lat,lon:point.lon,name:tags.name||tags.operator||"Mapped EV charging station",operator:tags.operator||null,access:tags.access||"unknown",socket:Object.entries(tags).filter(([k,v])=>k.startsWith("socket:")&&!k.slice(7).includes(":")&&!["no","0"].includes(v)).map(([k])=>k.slice(7)),source:"https://www.openstreetmap.org/"+e.type+"/"+e.id}];
 });
}
export function combineStations(snapshot,extra){return Array.from(new Map([...snapshot,...extra].map(s=>[s.id,s])).values())}
export async function requestRoadRoute(start,end,signal,fetcher=fetch){
 const url=routeURL(start,end);const response=await fetcher(url,{signal,headers:{Accept:"application/json"}});
 if(!response.ok)throw Error("Road routing service is temporarily unavailable. Try again or use a sample route.");
 return parseRoadRoute(await response.json(),start,end);
}
export async function requestRouteStations(route,signal,fetcher=fetch){
 const url="https://overpass-api.de/api/interpreter?"+new URLSearchParams({data:corridorQuery(route)}).toString();
 const response=await fetcher(url,{signal,headers:{Accept:"application/json"}});
 if(!response.ok)throw Error("Public charger lookup temporarily unavailable.");
 return parseStationResponse(await response.json());
}
