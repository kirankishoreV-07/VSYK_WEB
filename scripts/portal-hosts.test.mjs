// Run against the local production build. All POSTs target mismatched hosts
// and carry no credentials, phone numbers, or OTPs.
import assert from 'node:assert/strict';
import test from 'node:test';
import http from 'node:http';

function request(host,path,method='GET') {
  return new Promise((resolve,reject)=>{
    const req=http.request({hostname:'127.0.0.1',port:process.env.PORT||3130,path,method,
      headers:{host,'Content-Type':'application/json'}},res=>{
        res.resume();
        resolve({status:res.statusCode,location:res.headers.location && new URL(res.headers.location, "http://"+host).pathname});
      });
    req.on('error',reject);
    req.end(method==='POST'?'{}':undefined);
  });
}

for(const [host,role] of Object.entries({
  'vsykchits.in':'member','www.vsykchits.in':'member','admin.vsykchits.in':'admin',
  'staff.vsykchits.in':'staff','admin.vsykchits.in.example.com':'member',
})){
  test(host,async()=>{
    const home=await request(host,'/');
    if(role==='member')assert.equal(home.status,200);
    else assert.equal(home.location,'/portal');
    assert.equal((await request(host,'/portal/login')).status,200);
    assert.equal((await request(host,'/portal/login?role=admin')).location,'/portal/login');
    for(const [section,endpoint] of Object.entries({member:'otp/request',admin:'admin/login',staff:'staff/login'})){
      const page=await request(host,'/portal/'+section);
      if(section===role)assert.equal(page.status,200);
      else {
        assert.equal(page.location,'/portal/login');
        assert.equal((await request(host,'/vsyk-api/api/auth/'+endpoint,'POST')).status,404);
      }
    }
  });
}
