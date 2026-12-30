// Manufacturer-published nominal/installed battery pack sizes, checked 2026-12-30.
// consumption and average charging power are editable planning assumptions, not certified figures.
const tataNexon="https://prod-ev.tatamotors.com/content/tml/ev/in/en/nexon/ev/specifications.html";
const tataPunch="https://prod-ev.tatamotors.com/punch/ev/specifications.html";
const tataTiago="https://prod-ev.tatamotors.com/tiago/ev.html";
const hyundai="https://www.hyundai.com/in/en/find-a-car/creta-electric/specification";
const mgWindsor="https://www.mgmotor.co.in/vehicles/windsor-ev-electric-car-in-india.html";
const mgZS="https://www.mgmotor.co.in/vehicles/mgzsev-electric-car-in-india";
const mahindra="https://www.mahindraelectricsuv.com/faq.html";
const byd="https://www.byd.com/content/dam/byd-site/in/product/atto3/atto3.pdf";
const ather="https://www.atherenergy.com/450/specifications";
const rizta="https://www.atherenergy.com/rizta/specifications";
const tvs="https://www.tvsmotor.com/electric-scooters/tvs-iqube/variant-comparison";
const car=(id,brand,model,capacity,consumption,source,connector="CCS2",power=40)=>({id,brand,model,capacity,consumption,connector,power,category:"Car",source});
const scooter=(id,brand,model,capacity,source,power=.7)=>({id,brand,model,capacity,consumption:3.5,connector:"Verify two-wheeler connector",power,category:"Scooter",source});
export const VEHICLE_CATALOG=[
 car("nexon45","Tata","Nexon EV",45,15,tataNexon),
 car("nexon30","Tata","Nexon EV",30,15,"https://ev.tatamotors.com/content/dam/tml/ev/products/nexon/year-2024/ev/promoting-vc/brochure/nexon-ev-mr-and-45-brochure.pdf"),
 car("punch30","Tata","Punch EV",30,14,tataPunch),
 car("punch40","Tata","Punch EV",40,14,tataPunch),
 car("tiago19","Tata","Tiago EV",19,12,tataTiago,"CCS2",25),
 car("tiago24","Tata","Tiago EV",24,12,tataTiago,"CCS2",25),
 car("creta42","Hyundai","CRETA Electric",42,17,hyundai),
 car("creta514","Hyundai","CRETA Electric",51.4,17,hyundai),
 car("windsor38","MG","Windsor EV",38,16,mgWindsor),
 car("windsor529","MG","Windsor EV Pro",52.9,16,mgWindsor),
 car("zs503","MG","ZS EV",50.3,17,mgZS),
 car("be659","Mahindra","BE 6",59,18,mahindra,"CCS2",60),
 car("be679","Mahindra","BE 6",79,18,mahindra,"CCS2",60),
 car("xev59","Mahindra","XEV 9e",59,20,mahindra,"CCS2",60),
 car("xev79","Mahindra","XEV 9e",79,20,mahindra,"CCS2",60),
 car("atto6048","BYD","ATTO 3",60.48,17,byd),
 scooter("450x29","Ather","450X",2.9,ather,.45),
 scooter("450x35","Ather","450X",3.5,ather,.9),
 scooter("rizta29","Ather","Rizta",2.9,rizta,.45),
 scooter("rizta35","Ather","Rizta",3.5,rizta,.9),
 scooter("iqube35","TVS","iQube",3.5,tvs),
 scooter("iqube53","TVS","iQube ST",5.3,tvs,.95),
];
export const vehicleLabel=v=>v.brand+" "+v.model+" · "+v.capacity+" kWh";
export function filterVehicles({query="",category="All",brand="All"}={}){
 const search=query.trim().toLowerCase();
 return VEHICLE_CATALOG.filter(v=>(category==="All"||v.category===category)&&(brand==="All"||v.brand===brand)&&(!search||vehicleLabel(v).toLowerCase().includes(search)));
}
export const asGarageVehicle=v=>({name:vehicleLabel(v),capacity:v.capacity,consumption:v.consumption,connector:v.connector,power:v.power,category:v.category,catalogId:v.id,source:v.source});
