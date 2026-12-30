import {emptyGarage} from "./garage.mjs";
export const libraryTable="voltline_libraries";
export function validLibrary(data){return data?.version===1&&["vehicles","favorites","trips","sessions"].every(k=>Array.isArray(data[k]));}
export async function fetchLibrary(client,id){
 const {data,error}=await client.from(libraryTable).select("data,revision").eq("user_id",id).maybeSingle();
 if(error)throw Error(error.message||"Cloud read failed");
 if(data&&!validLibrary(data.data))throw Error("Cloud library format is not recognized; no data was overwritten.");
 return data?{garage:data.data,revision:data.revision}:{garage:emptyGarage(),revision:0};
}
// Compare-and-set revision protects another device's update rather than silently overwriting.
export async function persistLibrary(client,id,garage,revision){
 if(!validLibrary(garage))throw Error("Invalid library data");
 const payload={data:garage,revision:revision+1,updated_at:new Date().toISOString()};
 const req=revision===0?client.from(libraryTable).insert({user_id:id,...payload}):client.from(libraryTable).update(payload).eq("user_id",id).eq("revision",revision);
 const {data,error}=await req.select("revision").maybeSingle();
 if(error?.code==="23505"||(!data&&!error))throw Error("Library changed on another device. Reload before saving.");
 if(error)throw Error(error.message||"Cloud save failed");
 return data.revision;
}
