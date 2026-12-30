
const {chromium}=require('playwright');const assert=require('node:assert/strict');
(async()=>{const b=await chromium.launch({...(process.env.PLAYWRIGHT_BROWSER_EXECUTABLE?{executablePath:process.env.PLAYWRIGHT_BROWSER_EXECUTABLE}:{}),headless:true,args:['--no-first-run']});try{
const p=await b.newPage({viewport:{width:390,height:844}});const errors=[];p.on('pageerror',e=>errors.push(String(e)));await p.goto('http://127.0.0.1:5173/',{waitUntil:'domcontentloaded'});
const btn=(name)=>p.getByRole('button',{name,exact:true});
const nav=(name)=>p.getByRole('navigation',{name:'Explore Voltline'}).getByRole('button',{name,exact:true}).click();
await btn('Try Demo').click();await btn('Add a vehicle').click();await p.getByText('22 battery variants',{exact:true}).waitFor();
await p.getByLabel('Search electric vehicles').fill('Nexon');
await p.getByText('2 battery variants',{exact:true}).waitFor();
await btn('Select Tata Nexon EV · 45 kWh').click();
await p.waitForFunction(()=>document.activeElement?.getAttribute('aria-label')==='Vehicle name');assert.equal(await p.getByLabel('Battery capacity (kWh)',{exact:true}).inputValue(),'45');
await btn('Save vehicle').click();
await p.getByRole('heading',{name:'Tata Nexon EV · 45 kWh',exact:true}).waitFor();
await nav('Trip Planner');assert.equal(await p.getByLabel('Battery capacity',{exact:true}).inputValue(),'45');
await nav('Road map');await p.getByText(/45 kWh · 15 kWh/).waitFor();
await nav('Dashboard');await p.getByRole('button',{name:'+ Add',exact:true}).click();await btn('Electric scooters').click();await p.getByLabel('Search electric vehicles').fill('450X');await btn('Select Ather 450X · 3.5 kWh').click();await p.waitForFunction(()=>document.activeElement?.getAttribute('aria-label')==='Vehicle name');await btn('Save vehicle').click();
await p.getByRole('heading',{name:'Ather 450X · 3.5 kWh',exact:true}).waitFor();
await nav('Trip Planner');assert.equal(await p.getByLabel('Battery capacity',{exact:true}).inputValue(),'3.5');assert.equal(await p.getByLabel('Average charger power',{exact:true}).inputValue(),'0.9');assert.equal(await p.getByLabel('Trip distance',{exact:true}).inputValue(),'40');
await nav('Road map');await p.getByRole('alert').waitFor();assert.match(await p.getByRole('alert').innerText(),/car routes/);
await nav('Dashboard');await btn('Preview signup').click();await btn('Fill sample details').click();await btn('Preview Sign Up').click();await p.getByRole('heading',{name:'Choose your electric vehicle',exact:true}).waitFor();
await p.getByLabel('Filter vehicle brand').selectOption('Hyundai');await btn('Select Hyundai CRETA Electric · 51.4 kWh').click();await btn('Continue').click();await btn('Use Demo Card').click();await p.getByRole('heading',{name:'Hyundai CRETA Electric · 51.4 kWh',exact:true}).waitFor();
assert.deepEqual(errors,[]);console.log('PASS: searchable 22 model variants, manufacturer preset, garage, active car/scooter planner inputs, scooter road warning, and signup vehicle selection.');
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1})
