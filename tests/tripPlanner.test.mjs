import test from "node:test";
import assert from "node:assert/strict";
import { defaults, planTrip } from "../src/app/tripPlanner.mjs";
test("short trip requires no stops",()=>{const x=planTrip({...defaults,distance:40});assert.equal(x.stops.length,0);assert.equal(x.cost,0);assert.ok(x.destination>=defaults.reserve)});
test("long trip keeps reserve and charges only what is required",()=>{const x=planTrip(defaults);assert.equal(x.stops.length,2);assert.ok(x.stops[1].km>x.stops[0].km);assert.ok(Math.abs(x.destination-defaults.reserve)<1e-6);assert.ok(x.cost>0);assert.ok(x.totalHours>x.driveHours);assert.ok(x.stops.every(s=>s.departure<=defaults.target+1e-7))});
test("starts at reserve, charges at origin",()=>{const x=planTrip({...defaults,start:15,distance:20});assert.equal(x.stops[0].km,0);assert.ok(x.destination>=defaults.reserve-1e-6)});
test("invalid reserve, target, distance and power",()=>{for(const input of [{start:10},{target:20,reserve:25},{distance:0},{power:0},{capacity:NaN}])assert.throws(()=>planTrip({...defaults,...input}))});
test("exact first leg needs no charge",()=>{const base=planTrip({...defaults,distance:1});const x=planTrip({...defaults,distance:base.initialRange});assert.equal(x.stops.length,0);assert.ok(Math.abs(x.destination-defaults.reserve)<1e-6)});
