import {test} from 'node:test';
import assert from 'node:assert/strict';
import {randomBytes,randomUUID} from 'node:crypto';
import {createHandler} from '../api/account.mjs';

process.env.PRISME_KEY=randomBytes(32).toString('hex');
const name='sample_'+randomBytes(6).toString('hex');
const password=randomUUID(),replacement=randomUUID();
const site='https://prisme-droits.vercel.app';
let file;
const store={
 async read(path){return file?.path===path?file:null},
 async write(path,bytes,etag){
  assert.equal(etag,file?.etag);
  file={path,bytes,etag:randomUUID()};
 },
 async remove(path,etag){
  assert.equal(etag,file.etag);assert.equal(path,file.path);file=null;
 }
};
const handle=createHandler(store);
async function post(action,data={},extra={}){
 const headers={origin:site,'content-type':'application/json','x-prisme':'1',...extra};
 const result={headers:{},setHeader(k,v){this.headers[k]=v},end(data){this.data=JSON.parse(data)}};
 await handle({method:'POST',headers,body:{action,...data}},result);
 assert.match(result.headers['Cache-Control'],/no-store/);
 return result;
}
const session=r=>({cookie:r.headers['Set-Cookie'].split(';')[0],'x-prisme-tab':r.data.tab});
test('Optional profiles, secure session binding, recovery rotation and removal',async()=>{
 const created=await post('register',{name,password});
 assert.equal(created.statusCode,200);
 for(const token of ['SameSite=Strict','Secure','HttpOnly','Path=/','Max-Age=1800'])
  assert.ok(created.headers['Set-Cookie'].includes(token));
 const auth=session(created);
 for(const s of [name,password,created.data.recovery,created.data.tab]){
  assert.ok(!file.bytes.includes(s));assert.ok(!file.path.includes(s));
 }
 assert.equal((await post('profile',{},auth)).statusCode,200);
 assert.equal((await post('profile',{},{cookie:auth.cookie})).statusCode,401);
 assert.equal((await post('profile',{},{...auth,origin:'https://example.org'})).statusCode,403);
 assert.equal((await post('profile',{},{...auth,'x-prisme':''})).statusCode,403);
 assert.equal((await post('register',{name:name.toUpperCase(),password})).statusCode,409);
 assert.equal((await post('register',{name,password:'too short'})).statusCode,400);
 assert.equal((await post('bookmark',{guide:10,save:true},auth)).statusCode,400);
 assert.deepEqual((await post('bookmark',{guide:1,save:true},auth)).data.saved,[1]);
 assert.equal((await post('delete',{password:replacement},auth)).statusCode,401);
 const reset=await post('recover',{name,code:created.data.recovery,password:replacement});
 assert.equal(reset.statusCode,200);
 assert.equal((await post('profile',{},auth)).statusCode,401);
 assert.equal((await post('recover',{name,code:created.data.recovery,password})).statusCode,401);
 const changed=await post('change',{password:replacement,newPassword:password},session(reset));
 assert.equal(changed.statusCode,200);
 assert.equal((await post('profile',{},session(reset))).statusCode,401);
 assert.equal((await post('logout',{},session(changed))).statusCode,200);
 assert.equal((await post('profile',{},session(changed))).statusCode,401);
 const signed=await post('login',{name,password});
 assert.deepEqual(signed.data.saved,[1]);assert.equal(signed.data.recovery,undefined);
 assert.equal((await post('delete',{password},session(signed))).statusCode,200);
 assert.ok(!file);
});
