const {chromium}=require('../portal/node_modules/playwright');
const assert=require('node:assert/strict');
const port=process.env.PORT||3130;
const hosts={member:'http://localhost:'+port,admin:'http://admin.localhost:'+port,staff:'http://staff.localhost:'+port};
let origin=hosts.member;
const fs=require('node:fs');
(async()=>{
const browser=await chromium.launch({channel:'chrome'});
try {
const page=await browser.newPage({viewport:{width:1470,height:831},deviceScaleFactor:2});
const errors=[];
page.on('pageerror',e=>{errors.push(e.message);console.error(e.message.slice(0,220))});
page.on('response',r=>{if(r.status()>=400)console.error(r.status(),new URL(r.url()).pathname.slice(0,100))});
page.setDefaultTimeout(5000);
let role='member';
const user=()=>({id:'test-user',user_metadata:role==='member'?{customer_id:'test-member'}:{role}});
await page.routeWebSocket(/.*/,()=>{});
await page.route('**/*',route=>{
 const url=new URL(route.request().url()),p=url.pathname;
 if(Object.values(hosts).includes(url.origin)&&!p.startsWith('/vsyk-api'))return route.continue();
 if(p.includes('/api/reports/')){
   const file=p.endsWith('/member')?'transactions':'collections';
   const pdf=process.env.PDF_FIXTURES?fs.readFileSync(process.env.PDF_FIXTURES+'/'+file+'.pdf'):Buffer.from('%PDF-fixture');
   return route.fulfill({json:{pdf:pdf.toString('base64')}});
 }
 if(p.endsWith('otp/request'))return route.fulfill({json:{ok:true}});
 if(p.endsWith('otp/verify')||p.endsWith('admin/login')||p.endsWith('staff/login')){
 const encode=x=>Buffer.from(JSON.stringify(x)).toString('base64url');
 const token=[encode({alg:'HS256'}),encode({sub:'test-user',exp:Math.floor(Date.now()/1000)+3000}),encode('fixture')].join('.');
 return route.fulfill({json:{ok:true,customerId:'test-member',session:{access_token:token,refresh_token:'fixture'}}});
 }
 if(p.endsWith('/staff/tasks'))return route.fulfill({json:{staffName:'Test Staff',tasks:[1,2].map(n=>({
   id:'t'+n,customerName:'Member '+n,phone:'',address:'Coimbatore',ticket:n,instalment:n+1,dueDate:'2026-12-20',daysOverdue:n-1,toCollect:1250000*n,awaiting:0,status:n===1?'pending':'contacted',notes:''
 }))}});
 if(p.includes('auth/v1/user'))return route.fulfill({json:user()});
 if(p.includes('rest/v1/')||p.startsWith('/vsyk-api')){
 const item=p.endsWith('/customers')?{id:'test-member',full_name:'Test Member',customer_type:'Individual',customer_id:'VSYK-1001',created_at:'2025-01-01',kyc_status:'verified'}:p.endsWith('admin_users')&&role==='admin'?{id:'test-user'}:null;
 return route.fulfill({json:route.request().headers().accept?.includes('object')?item||{}:item?[item]:[]});
 }
 return route.abort();
});
const show=async name=>{await page.waitForTimeout(650);console.log(name,new URL(page.url()).pathname,(await page.locator('body').innerText()).slice(0,190));await page.screenshot({path:'/tmp/portal-'+name+'.png'})};
await page.goto(origin+'/');
await page.locator('a[href="/portal/login"]').first().click({timeout:12000});
await page.waitForURL('**/portal/login');
await page.goto(origin+'/admin/reports');
await page.waitForURL('**/portal/login');
await page.goto(origin+'/app/wallet');
await page.waitForURL('**/portal/login');
await page.goto(origin+'/login');
// A focusable input can still sit inside a completely unpainted panel.
async function checkLoginPaint(){
 const input=page.locator('main input').first();
 await input.click();
 const box=await input.boundingBox();
 assert.ok(box.width>100 && box.y>0 && box.y+box.height<page.viewportSize().height);
 const png=await page.locator('.web-login main').screenshot({scale:'css'});
 const ink=await page.evaluate(async data=>{
   const image=new Image();
   image.src='data:image/png;base64,'+data;
   await image.decode();
   const canvas=document.createElement('canvas');
   canvas.width=image.width;
   canvas.height=image.height;
   const ctx=canvas.getContext('2d');
   ctx.drawImage(image,0,0);
   const pixels=ctx.getImageData(0,120,image.width,image.height-120).data;
   let count=0;
   for(let i=0;i<pixels.length;i+=4) if(pixels[i]<145 && pixels[i+1]<160 && pixels[i+3]>200) count++;
   return count;
 },png.toString('base64'));
 assert.ok(ink>700,'Login panel below header appears blank: '+ink);
}
await checkLoginPaint();
await page.reload();
await checkLoginPaint();
await page.locator('main input').first().fill('+91 91234 56789');
assert.equal(await page.locator('main input').first().inputValue(),'9123456789');
await page.locator('main input').first().fill('');
await show('login');
assert.doesNotMatch(await page.locator('body').innerText(),/admin|staff/i);
await page.getByLabel('Change language').click();
await page.getByLabel('மொழியை மாற்று').waitFor();
await show('tamil');
const ta=require('../portal/lib/locales/ta.json');
const en=require('../portal/lib/locales/en.json');
const variables=value=>String(value).match(/{{.*?}}/g)?.sort()||[];
for(const [section,labels] of Object.entries(en)){
 for(const [key,value] of Object.entries(labels)){
   assert.ok(ta[section]?.[key],section+'.'+key);
   assert.deepEqual(variables(ta[section][key]),variables(value),section+'.'+key);
 }
}
await page.reload();
await page.locator('html[lang="ta-IN"]').waitFor({state:'attached'});
async function chooseLogin(label){
 const host=label===ta.login.admin?hosts.admin:label===ta.staff.login_staff?hosts.staff:hosts.member;
 await page.goto(host+'/portal/login?role='+(host===hosts.admin?'staff':'admin'));
 await page.waitForURL(host+'/portal/login');
 await page.locator('main input').first().waitFor();
 if(await page.getByLabel('Change language').isVisible())await page.getByLabel('Change language').click();
 await page.getByLabel('மொழியை மாற்று').waitFor();
 assert.equal(await page.locator('main input').count(),host===hosts.member?1:2);
}
async function checkTamil(label,heading){
 await chooseLogin(label);
 assert.ok((await page.locator('aside h1').textContent()).includes(heading));
 const english=await page.locator('.web-login').evaluate(root=>[
   root.innerText,...Array.from(root.querySelectorAll('input,[aria-label]'),el=>(el.placeholder||'')+' '+(el.getAttribute('aria-label')||''))
 ].join(' ').replace(/VSYK CHITS|VSYK|OTP/g,'').match(/[A-Za-z]+/g));
 assert.equal(english,null);
 await checkLoginPaint();
}
await checkTamil(ta.login.admin,ta.login.adminTitle);
await page.getByLabel(ta.login.showPassword).click();
await page.getByLabel(ta.login.hidePassword).click();
await page.getByText(ta.login.adminSubmit,{exact:true}).click();
await page.getByText(ta.login.adminMissing).waitFor();
await page.getByText(ta.common.ok,{exact:true}).click();
await page.route('**/api/auth/admin/login',route=>route.fulfill({status:401,json:{error:'Incorrect password'}}),{times:1});
await page.locator('input').first().fill('fixture');
await page.locator('input').last().fill('fixture');
await page.getByText(ta.login.adminSubmit,{exact:true}).click();
await page.getByText(ta.login.adminInvalid).waitFor();
await page.getByText(ta.common.ok,{exact:true}).click();
for(const el of await page.locator('input').all()) await el.fill('');
await show('ta-admin');
await checkTamil(ta.staff.login_staff,ta.login.staffTitle);
await show('ta-staff');
await page.setViewportSize({width:320,height:680});
for (const label of [ta.login.admin,ta.staff.login_staff,ta.login.member]){
 await chooseLogin(label);
 await page.evaluate(()=>document.fonts.ready);
 const overflow=await page.locator('main div').evaluateAll(nodes=>nodes.filter(n=>n.clientWidth && n.scrollWidth>n.clientWidth+2).map(n=>n.innerText.slice(0,25)));
 await page.screenshot({path:'/tmp/ta-'+label+'.png',scale:'css'});
 assert.deepEqual(overflow,[]);
}
await page.locator('input').first().fill('9123456789');
await page.getByText(ta.login.sendOtp,{exact:true}).click();
await page.getByText(ta.login.enterOtp,{exact:true}).waitFor();
await show('ta-otp');
await page.getByText(ta.login.changeNumber,{exact:true}).click();
await page.setViewportSize({width:1470,height:831});

await page.getByLabel('மொழியை மாற்று').click();
await page.getByLabel('Change language').waitFor();
await page.locator('input').first().fill('9123456789');
await page.locator('input').first().press('Enter');
await show('otp');
await page.locator('input').first().fill('123456');
await page.locator('input').first().press('Enter');
await show('home');
assert.ok((await page.locator('main').boundingBox()).width>750);
await page.getByText('Test Member',{exact:true}).first().waitFor();
const group={name:'VSYK-6LAC',id:'group-1',duration_months:12,value:60000000,accounting_type:'accounted',monthly_installment:5000000};
await page.route('**/rest/v1/chit_members?*',r=>r.fulfill({json:[{chit_group:group,id:'m-1',chit_group_id:group.id,bid_status:'active',current_month:4}]}));
await page.route('**/rest/v1/payment_schedules?*',r=>r.fulfill({json:[{month_number:4,id:'s1',amount:5000000,due_date:'2027-01-06'}]}));
await page.route('**/rest/v1/auctions?*',r=>r.fulfill({json:[{id:'a-1',status:'upcoming',chit_group:group,chit_group_id:group.id,scheduled_at:'2027-01-05T10:00:00Z',min_bid:100000}]}));
await page.reload();
await page.getByText('VSYK-6LAC').first().waitFor();
await show('member-active');
await page.setViewportSize({width:390,height:844});
await show('member-small');
await page.getByLabel('Change language').click();
await show('member-ta');

const strip=page.locator('.chit-strip');
assert.ok(await strip.evaluate(el=>el.scrollWidth<=el.clientWidth+1),'Single active chit must fit after resizing');
await page.getByLabel('மொழியை மாற்று').click();
await page.getByLabel('Change language').waitFor();
await page.setViewportSize({width:1470,height:831});
for(const table of ['chit_members','payment_schedules','auctions'])await page.unroute('**/rest/v1/'+table+'?*');
await page.locator('aside a').filter({hasText:/Chits$/}).click();
await page.waitForURL('**/portal/member/chits');
await show('chits');
await page.goto(origin+'/app/auctions');await show('member-auctions');
await page.goto(origin+'/app/profile');await show('profile');assert.ok(!(await page.locator('body').innerText()).includes('undefined'));
await page.goto(origin+'/portal/member/profile/nominees');await show('nominees');
await page.goto(origin+'/app/wallet');await show('wallet');
async function pdf(label,option) {
 await page.getByText(label,{exact:true}).first().click();
 await page.getByText(option,{exact:true}).last().click();
 const download=page.waitForEvent('download');
 await page.getByText('All time',{exact:true}).last().click();
 const saved=await download;
 assert.ok(saved.suggestedFilename().endsWith('.pdf'));
 const bytes=fs.readFileSync(await saved.path());
 assert.equal(bytes.subarray(0,4).toString(),'%PDF');
 if(process.env.PDF_FIXTURES)assert.ok(bytes.equals(fs.readFileSync(process.env.PDF_FIXTURES+'/'+(role==='admin'?'collections':'transactions')+'.pdf')));
}
await pdf('Download PDF','Transaction history');
await page.goto(origin+'/admin');await show('guard');assert.ok(page.url().includes('/portal/login'));
await page.setViewportSize({width:390,height:844});
origin=hosts.admin;
await page.goto(origin+'/');
await page.getByLabel('மொழியை மாற்று').click();
await page.getByLabel('Change language').waitFor();
await checkLoginPaint();
await show('adminLogin');
role='admin';
await page.locator('input').first().fill('fixture');
await page.locator('input').last().fill('fixture');
await page.locator('input').last().press('Enter');
await show('admin');assert.ok(page.url().endsWith('/admin/dashboard'));
await page.getByLabel('Open admin menu').click();
await page.getByRole('dialog').getByText('Staff approvals').waitFor();
await show('admin-menu');
await page.keyboard.press('Escape');
await page.setViewportSize({width:1360,height:850});
await page.keyboard.press('Control+k');
const menu=page.getByRole('dialog');
await menu.getByRole('textbox').fill('Test Member');
await menu.getByText('Test Member').waitFor();
await show('admin-search');
await page.keyboard.press('Escape');
await page.getByRole('button',{name:'New Customer',exact:true}).click();
await page.getByText('Add New Customer',{exact:true}).waitFor();
await page.goto(origin+'/portal/admin/customers');
await page.getByLabel('Search customers').fill('Test');
await page.getByLabel('Payment history for Test Member').waitFor();
await page.getByLabel('Customer type').selectOption('Company');
await page.getByText('No customers match the selected filters.').waitFor();
await page.getByLabel('Customer type').selectOption('Individual');
await show('directory');
const memberId='membership-1', groupId='group-1';
const months=Array.from({length:6},(_,i)=>i+1);
const fixture={
 chit_members:[{id:memberId,customer_id:'test-member',chit_group_id:groupId,ticket_number:1,bid_status:'active',chit_groups:{id:groupId,name:'VSYK-6LAC',value:60000000,monthly_installment:10000000,accounting_type:'unaccounted',duration_months:6,start_date:'2025-01-01'}}],
 payment_schedules:months.map(n=>({id:'schedule-'+n,chit_member_id:memberId,month_number:n,due_date:'2025-0'+n+'-05',amount:10000000})),
 auctions:months.slice(0,5).map(n=>({id:'auction-'+n,chit_group_id:groupId,auction_number:n,status:'completed',final_due_amount:10000000})),
 cash_collections:[2,3,4,5].map(n=>({id:'cash-'+n,chit_member_id:memberId,month_number:n,amount:n===2?5000000:10000000,recorded_at:'2025-0'+n+'-04'}))
};
const mockPayments=route=>route.fulfill({json:fixture[new URL(route.request().url()).pathname.split('/').pop()]});
const paymentPaths=/\/rest\/v1\/(chit_members|payment_schedules|auctions|cash_collections)\?/;
await page.route(paymentPaths,mockPayments);
await page.getByLabel('Payment history for Test Member').click();
await page.locator('.payment-plan li').first().waitFor();
await show('payment-plan');
await page.getByText('Showing 1 to 5 of 6 cycles').waitFor();
const firstCycle=page.getByTestId('payment-row').first();
await firstCycle.click();
await page.getByTestId('payment-detail').waitFor();
await firstCycle.click();
await page.getByTestId('payment-detail').waitFor({state:'hidden'});
assert.equal(await page.locator('.payment-plan li').count(),6);
assert.ok((await page.locator('.payment-plan').boundingBox()).height<260);
await page.setViewportSize({width:390,height:844});
await show('payment-mobile');
await page.setViewportSize({width:1360,height:850});
await page.goto(origin+'/portal/admin/customers/test-member');
await page.getByTestId('customer-jumps').waitFor();
await show('customer-hub');
await page.unroute(paymentPaths,mockPayments);
await page.goto(origin+'/admin/dashboard');
await show('overview');
const nowIST=new Date(Date.now()+19800000);
const names=['Kaveri','Marudham','Vaigai','Thendral','Mullai','Kurinji'];
const groups=names.map((name,i)=>({id:'g'+i,name,status:'active',value:50000000,duration_months:20,monthly_installment:2500000,accounting_type:i===3?'unaccounted':'accounted'}));
const entries=groups.flatMap((g,i)=>[6,8,7,11,12,[17,7,9,14,10,11][i]].map((v,j)=>({
chit_member_id:'t'+i,month_number:1,amount:v*(6-i)*100000,status:'completed',payment_type:'installment',
transaction_date:new Date(Date.UTC(nowIST.getUTCFullYear(),nowIST.getUTCMonth()-5+j,1)-19800000).toISOString()
})));
const reportData={chit_groups:groups,chit_members:groups.flatMap((g,i)=>[i,...(!i?[1,2,3,4,5]:[])].map(k=>({id:k===i?'t'+i:'other'+k,customer_id:'m'+k,chit_group_id:g.id,customers:{full_name:['Kumar R','Selvi M','Aruna K','Ashok S','Amala R','Deepa V'][k]},bid_status:'active',participation_share:1}))),
chit_member_transactions:[...entries.filter(e=>e.chit_member_id!=='t3'),{...entries[5],payment_type:'dividend',amount:3450000}],
cash_collections:entries.filter(e=>e.chit_member_id==='t3').map(e=>({...e,recorded_at:e.transaction_date})),
payment_schedules:[{chit_member_id:'other2',month_number:1,due_date:'2020-01-01'}],staff_collections:[{amount:895000}],auctions:[{status:'live'}]};
const reportPaths=/rest\/v1\/(chit_groups|chit_members|chit_member_transactions|cash_collections|auctions|staff_collections|payment_schedules)\?/;
await page.route(reportPaths,r=>r.fulfill({json:reportData[new URL(r.request().url()).pathname.split('/').pop()]}));
await page.goto(origin+'/admin/reports');await show('reports');
await page.locator('.r-ring').waitFor();
await page.locator('.share-list button').first().click();
await show('report-details');
await page.getByText('Membership network',{exact:true}).first().click();
await show('report-network');
await page.locator('.graph>div:last-child button').first().click();
await page.locator('.r-tabs').getByText('Overview',{exact:true}).first().click();
await page.getByLabel('Reporting period').selectOption('all');
await page.getByText('Collection mix',{exact:true}).waitFor();
await page.getByLabel('Reporting period').selectOption('month');
await page.setViewportSize({width:390,height:844});
await show('report-phone');
await page.setViewportSize({width:1360,height:850});
await page.unroute(reportPaths);

await page.getByText('Export',{exact:true}).first().click();
const csvDownload=page.waitForEvent('download');
await page.getByText('This month · CSV',{exact:true}).click();
const csvReport=fs.readFileSync(await (await csvDownload).path(),'utf8');
assert.ok(csvReport.includes('Kaveri')&&csvReport.includes('102000.00'));
await pdf('Export','Collections report');
await page.locator('aside a').filter({hasText:/Groups$/}).click();
await show('groups');
await page.getByText('Initialize New Group',{exact:true}).click();
await page.getByText('Select Date',{exact:true}).first().click();
await page.locator('input[type=date]').fill('2026-12-31');
await page.getByText('DONE',{exact:true}).first().click();
await page.getByText('31/12/2026',{exact:true}).first().waitFor();
// Exercise auction setup without launching or touching production data.
const auctionGroup = {
 id:'88888888-8888-4888-8888-888888888888', name:'Auction Test Group', group_code:'ATG',
 status:'active', value:10000000, duration_months:2, capacity:2, monthly_installment:5000000,
};
const auctionRows = [
 {id:'scheduled-cycle',auction_number:1,scheduled_at:'2099-06-01T12:00:00Z',closes_at:'2099-06-01T14:00:00Z',min_bid:1000,max_bid:500000},
 {id:'pending-cycle',auction_number:2,scheduled_at:'1970-01-01T00:00:00Z',min_bid:0,max_bid:0},
].map(row=>({...row,status:'upcoming',chit_group_id:auctionGroup.id,chit_groups:auctionGroup}));
const auctionFixturePaths = /rest\/v1\/(auctions|chit_groups)\?/;
await page.route(auctionFixturePaths, route => {
 const url = new URL(route.request().url());
 assert.equal(route.request().method(),'GET');
 return route.fulfill({json:url.pathname.endsWith('/auctions') ? auctionRows
   : route.request().headers().accept?.includes('object') ? auctionGroup : [auctionGroup]});
});
await page.goto(origin+'/admin/auctions');
await page.getByText('Scheduled Auctions',{exact:true}).waitFor();
await page.getByText('Auctions to Set Up',{exact:true}).waitFor();
await page.getByRole('button',{name:'Start live auction · Auction Test Group · Auction #2',exact:true}).click();
await page.getByText('Go Live Now',{exact:true}).waitFor();
assert.ok(page.url().includes('prepareAuction=pending-cycle'));
await page.goto(origin+'/portal/admin/groups/'+auctionGroup.id);
await page.getByText('Start Live Auction · Auction #1',{exact:true}).waitFor();
await page.getByRole('button',{name:'Start live auction #1',exact:true}).click();
await page.getByText('Go Live Now',{exact:true}).waitFor();
await page.unroute(auctionFixturePaths);
for (const slug of ['customers','auctions','collections/followups','collections/approvals','settings','dashboard']){
 await page.goto(origin+'/admin/'+slug);
 await show(slug.replace('/','-'));
 assert.ok(page.url().includes('/portal/admin/'));
}
await page.getByText('Sign out',{exact:true}).first().click();
await page.waitForURL('**/portal/login**');
role='staff';
origin=hosts.staff;
await page.goto(origin+'/');
await page.getByLabel('மொழியை மாற்று').click();
await page.getByLabel('Change language').waitFor();
await checkLoginPaint();
await page.locator('input').first().fill('9123456789');
await page.locator('input').last().fill('fixture');
await page.locator('input').last().press('Enter');
await page.getByText('Test Staff',{exact:true}).waitFor();
await show('staff');
await page.emulateMedia({reducedMotion:'reduce'});
await page.setViewportSize({width:390,height:844});
await page.getByRole('tab',{name:'My entries'}).click();
await page.getByRole('tab',{name:'To collect'}).click();
await page.getByTestId('staff-metrics').waitFor();
assert.equal(await page.getByTestId('staff-metrics').locator('> div').first().evaluate(el=>getComputedStyle(el).animationName),'none');
await show('staff-mobile');
assert.equal(errors.length,0)
} finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exitCode=1});
