
const {chromium}=require('playwright');const assert=require('node:assert/strict');
(async()=>{const b=await chromium.launch({...(process.env.PLAYWRIGHT_BROWSER_EXECUTABLE?{executablePath:process.env.PLAYWRIGHT_BROWSER_EXECUTABLE}:{}),headless:true,args:['--no-first-run']});try{
const p=await b.newPage({viewport:{width:390,height:844}});const errors=[];p.on('pageerror',e=>errors.push(String(e)));await p.goto('http://127.0.0.1:5173/',{waitUntil:'domcontentloaded'});
const button=(name)=>p.getByRole('button',{name,exact:true});
const nav=(name)=>p.getByRole('navigation',{name:'Explore Voltline'}).getByRole('button',{name,exact:true}).click();
await button('Try Demo').click();await p.getByRole('heading',{name:'Ready for the road?',exact:true}).waitFor();
await button('Add a vehicle').click();
await p.getByLabel('Vehicle name',{exact:true}).fill('Test EV');await p.getByLabel('Battery capacity (kWh)',{exact:true}).fill('75');await p.getByLabel('Consumption (kWh/100 km)',{exact:true}).fill('20');await button('Save vehicle').click();
await p.getByRole('heading',{name:'Test EV',exact:true}).waitFor();
await nav('Trip Planner');assert.equal(await p.getByLabel('Battery capacity',{exact:true}).inputValue(),'75');
await button('Save Trip Locally').click();await nav('Dashboard');await p.getByText('Long trip',{exact:true}).waitFor();
await nav('Road map');await p.getByRole('heading',{name:'Charging Map',exact:true}).waitFor();await p.getByText('All 24 mapped candidates',{exact:true}).click();
const fav=p.getByRole('button',{name:/^Favourite /}).first();const favName=(await fav.getAttribute('aria-label')).replace(/^Favourite /,'');await fav.click();assert.equal(await fav.getAttribute('aria-pressed'),'true');
await button('Save road trip').click();await nav('Dashboard');await p.getByText(favName,{exact:true}).waitFor();await p.getByText('Bengaluru to Mysuru',{exact:true}).waitFor();
await nav('Find chargers');await button('Open charging simulator').click();await p.getByRole('button',{name:/GreenCharge Plaza/}).click();await button('Navigate').click();await button('Next Step').click();await button('Next Step').click();await button('Next Step').click();await button('Arrived — Start Charging').click();await button('Use NFC tap instead').click();await p.waitForTimeout(2500);await button('Stop Charging').click();const due=await p.getByText('Amount Due',{exact:true}).locator('..').locator('span').last().innerText();
await button('Yes, Stop Session').click();await button('Simulate payment '+due).click();await p.getByText('Demo session receipt',{exact:true}).waitFor();await button('Done').click();await button('Back to Home').click();await p.getByText('GreenCharge Plaza',{exact:true}).waitFor();
await p.reload();await button('Try Demo').click();await p.getByRole('heading',{name:'Test EV',exact:true}).waitFor();await p.getByText('Long trip',{exact:true}).waitFor();await p.getByText(favName,{exact:true}).waitFor();await p.getByText('GreenCharge Plaza',{exact:true}).waitFor();
assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
await p.setViewportSize({width:1440,height:900});const box=await p.getByLabel('Driver dashboard').boundingBox();assert.ok(box.width>1000);assert.deepEqual(errors,[]);
console.log('PASS: dashboard, garage, planner vehicle defaults, saved trip, mapped favourite, route save, simulated charging history, persisted reload, mobile/desktop layouts, no browser runtime errors.');
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1})
