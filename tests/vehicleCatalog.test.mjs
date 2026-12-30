import test from "node:test";
import assert from "node:assert/strict";
import {VEHICLE_CATALOG,filterVehicles,asGarageVehicle} from "../src/app/vehicleCatalog.mjs";
import {emptyGarage,saveVehicle} from "../src/app/garage.mjs";
import {defaults,planTrip} from "../src/app/tripPlanner.mjs";
test("catalog includes Indian cars and scooter battery variants with sources",()=>{assert.ok(VEHICLE_CATALOG.length>=20);assert.ok(VEHICLE_CATALOG.every(v=>v.source.startsWith("https://")&&v.capacity>=2));assert.equal(new Set(VEHICLE_CATALOG.map(v=>v.id)).size,VEHICLE_CATALOG.length);assert.equal(filterVehicles({query:"Nexon",category:"Car"}).length,2);assert.ok(filterVehicles({category:"Scooter"}).every(v=>v.category==="Scooter"))});
test("selecting a vehicle preserves actual battery and editable assumptions",()=>{const car=VEHICLE_CATALOG.find(v=>v.id==="nexon45");const g=saveVehicle(emptyGarage(),asGarageVehicle(car));assert.equal(g.vehicles[0].capacity,45);assert.equal(g.vehicles[0].catalogId,"nexon45");assert.equal(g.vehicles[0].category,"Car")});
test("scooter supported in distance-only model",()=>{const v=asGarageVehicle(VEHICLE_CATALOG.find(v=>v.id==="450x35"));const g=saveVehicle(emptyGarage(),v);const saved=g.vehicles[0];assert.equal(saved.capacity,3.5);const trip=planTrip({...defaults,capacity:saved.capacity,consumption:saved.consumption,power:saved.power,distance:40,speed:30});assert.ok(trip.destination>=defaults.reserve);assert.equal(trip.stops.length,0)});
