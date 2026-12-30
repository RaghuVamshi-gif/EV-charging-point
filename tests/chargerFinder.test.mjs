import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import {findChargers,accessLabel} from "../src/app/chargerFinder.mjs";
const {stations}=JSON.parse(fs.readFileSync(new URL("../src/app/map-data/stations.json",import.meta.url),"utf8"));
test("city radius filters actual mapped stations",()=>{const a=findChargers(stations,{city:"bengaluru",radius:50});assert.ok(a.length>0);assert.ok(a.every(s=>s.distance<=50));assert.ok(a.every(s=>s.source.startsWith("https://www.openstreetmap.org/")));const b=findChargers(stations,{city:"hyderabad",radius:50});assert.ok(b.length>0);assert.notDeepEqual(a.map(s=>s.id),b.map(s=>s.id))});
test("search, public access and unknown connectors",()=>{const a=findChargers(stations,{city:"all",query:"BESCOM"});assert.ok(a.length>0);assert.ok(a.every(s=>(s.name+" "+s.operator).toLowerCase().includes("bescom")));assert.ok(findChargers(stations,{access:"public"}).every(s=>["yes","public","permissive"].includes(s.access)));assert.ok(findChargers(stations,{connector:"unknown"}).every(s=>!s.socket.length));assert.equal(accessLabel("unknown"),"Access not recorded")});
test("private sites and unmatched search excluded",()=>{assert.equal(findChargers([...stations,{access:"private",name:"Private",lat:12.97,lon:77.59}],{city:"all",query:"Private"}).filter(s=>s.access==="private").length,0);assert.equal(findChargers(stations,{query:"zzzz-not-a-real-station"}).length,0)});
