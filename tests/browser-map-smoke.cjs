
const {chromium}=require('playwright');const assert=require('node:assert/strict');
(async()=>{const b=await chromium.launch({...(process.env.PLAYWRIGHT_BROWSER_EXECUTABLE?{executablePath:process.env.PLAYWRIGHT_BROWSER_EXECUTABLE}:{}),headless:true,args:['--no-first-run']});
try{
const p=await b.newPage({viewport:{width:390,height:844}}), errors=[];p.on('pageerror',e=>errors.push(String(e)));
await p.goto('http://127.0.0.1:5173/',{waitUntil:'domcontentloaded'});
await p.getByRole('button',{name:'Try Demo',exact:true}).click();
await p.getByRole('navigation',{name:'Explore Voltline'}).getByRole('button',{name:'Road map',exact:true}).click();
await p.getByRole('heading',{name:'Charging Map',exact:true}).waitFor();
await p.getByText('24 mapped candidates within 5 km',{exact:true}).waitFor();
await p.locator('.leaflet-overlay-pane path').nth(2).waitFor({state:'attached'});assert.ok(await p.locator('.leaflet-overlay-pane path').count()>2);
await p.getByLabel('Choose a sample road route').selectOption('hyderabad');
await p.getByText('Incomplete route coverage',{exact:true}).waitFor();
await p.getByLabel('Choose a sample road route').selectOption('mysuru');
await p.getByRole('button',{name:'Edit',exact:true}).click();
await p.getByLabel('Start charge (%)',{exact:true}).fill('45');
await p.getByRole('button',{name:'Update plan',exact:true}).click();
await p.getByText('1 suggested charging stop',{exact:true}).waitFor();
await p.getByText(/Stop 1 · route km/).waitFor();
assert.ok(await p.getByRole('link',{name:'Open in Google Maps',exact:true}).count()===1);
await p.getByRole('button',{name:'Open custom-distance planner',exact:true}).click();await p.getByRole('heading',{name:'Trip Planner',exact:true}).waitFor();
await p.getByRole('button',{name:'Plan with mapped chargers',exact:true}).click();await p.getByRole('heading',{name:'Charging Map',exact:true}).waitFor();
assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
const tiles=await p.locator('.leaflet-tile-loaded').count();
console.log('PASS mobile: selected real routes, rendered '+await p.locator('.leaflet-overlay-pane path').count()+' markers/paths, coverage gap warning, vehicle settings, real charger recommendation, map/planner navigation. Loaded basemap tiles: '+tiles);
await p.setViewportSize({width:1440,height:900});
const box=await p.getByLabel('Route-aware charger map').boundingBox();assert.ok(box.width>800);
assert.deepEqual(errors,[]);
console.log('PASS desktop: expanded map workspace and zero browser runtime errors.');
}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
