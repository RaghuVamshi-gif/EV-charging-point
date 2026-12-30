
const {chromium}=require('playwright');const assert=require('node:assert/strict');
(async()=>{const b=await chromium.launch({...(process.env.PLAYWRIGHT_BROWSER_EXECUTABLE?{executablePath:process.env.PLAYWRIGHT_BROWSER_EXECUTABLE}:{}),headless:true,args:['--no-first-run']});try{
const p=await b.newPage({viewport:{width:1440,height:900}});const errors=[];p.on('pageerror',e=>errors.push(String(e)));await p.goto('http://127.0.0.1:5173/',{waitUntil:'domcontentloaded'});
const btn=(name)=>p.getByRole('button',{name,exact:true});
await p.getByRole('heading',{name:/Welcome to Voltline|Create your demo profile/}).waitFor();
assert.ok(await btn('Preview Sign Up').isDisabled());

await btn('Fill sample details').click();assert.equal(await p.getByLabel('Email Address',{exact:true}).inputValue(),'driver@example.invalid');assert.ok(!(await btn('Preview Sign Up').isDisabled()));await btn('Show password').click();assert.equal(await p.getByLabel('Password',{exact:true}).getAttribute('type'),'text');await btn('Demo Log In').click();await btn('Preview Sign In').click();
await p.getByText('Choose your electric vehicle',{exact:true}).waitFor();await btn('Skip for now').click();await btn('Use Demo Card').click();await p.getByRole('heading',{name:'Ready for the road?',exact:true}).waitFor();
await p.getByRole('navigation',{name:'Explore Voltline'}).getByRole('button',{name:'Find chargers',exact:true}).click();await p.getByRole('heading',{name:'Mapped charging stations',exact:false}).waitFor();
await p.getByLabel('Search mapped chargers').fill('BESCOM');await p.getByText('BESCOM',{exact:true}).first().waitFor();
await p.locator('.leaflet-overlay-pane path').first().waitFor({state:'attached'});assert.ok(await p.locator('.leaflet-overlay-pane path').count()>0);
await p.getByRole('button',{name:/^View station /}).first().click();await p.getByRole('link',{name:'Open in Google Maps',exact:true}).waitFor();assert.ok(await p.getByRole('link',{name:'Open in Google Maps',exact:true}).count()===1);
await btn('Reset filters').click();await p.getByLabel('Charger city').selectOption('hyderabad');
await p.getByLabel('Search mapped chargers').fill('zzzz');await p.getByText('No mapped locations match these filters. Try a wider radius or reset.',{exact:true}).waitFor();
await btn('Reset filters').click();await p.getByLabel('Charger city').selectOption('all');await p.getByText('67 found',{exact:true}).waitFor();
await p.getByLabel('Charger city').selectOption('bengaluru');
await p.waitForTimeout(1500);

await p.setViewportSize({width:390,height:844});assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
await btn('Open charging simulator').click();await p.getByText('CHARGING SIMULATOR · FICTIONAL STATIONS',{exact:true}).waitFor();await p.getByRole('button',{name:/GreenCharge Plaza/}).waitFor();
assert.deepEqual(errors,[]);
console.log('PASS: polished welcome, form validation, sample credentials, login preview, actual station search, city/access map, selected station source, empty search, all 67 locations, responsive view, and separate simulator.');
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1})
