import test from "node:test";
import assert from "node:assert/strict";
import {fetchLibrary,persistLibrary,validLibrary} from "../src/app/cloudLibrary.mjs";
import {emptyGarage} from "../src/app/garage.mjs";
function mock(result,calls=[]){
 const chain={select:(...a)=>(calls.push(["select",...a]),chain),eq:(...a)=>(calls.push(["eq",...a]),chain),insert:(a)=>(calls.push(["insert",a]),chain),update:(a)=>(calls.push(["update",a]),chain),maybeSingle:async()=>result};
 return {from:(name)=>(calls.push(["from",name]),chain)};
}
test("new account receives empty isolated library",async()=>{const c=[];const x=await fetchLibrary(mock({data:null,error:null},c),"user-1");assert.deepEqual(x.garage,emptyGarage());assert.equal(x.revision,0);assert.ok(c.some(a=>a[0]==="eq"&&a[1]==="user_id"&&a[2]==="user-1"))});
test("cloud insert and revision-conditioned update",async()=>{const c=[];const g=emptyGarage();assert.equal(await persistLibrary(mock({data:{revision:1},error:null},c),"u",g,0),1);assert.equal(c.find(a=>a[0]==="insert")[1].user_id,"u");await persistLibrary(mock({data:{revision:2},error:null},c),"u",g,1);assert.ok(c.some(a=>a[0]==="eq"&&a[1]==="revision"&&a[2]===1))});
test("conflicts and invalid data never silently overwrite",async()=>{assert.equal(validLibrary({}),false);await assert.rejects(persistLibrary(mock({data:null,error:null}),"u",emptyGarage(),2),/changed/);await assert.rejects(persistLibrary(mock({data:null,error:{code:"23505"}}),"u",emptyGarage(),0),/changed/);await assert.rejects(fetchLibrary(mock({data:{revision:1,data:{}},error:null}),"u"),/not recognized/)});
