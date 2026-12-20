import {test} from 'node:test';
import assert from 'node:assert/strict';
import {randomBytes,randomUUID,scryptSync} from 'node:crypto';
import {createHandler} from '../api/account.mjs';

process.env.PRISME_KEY=randomBytes(32).toString('hex');
const name='sample_'+randomBytes(6).toString('hex');
const password=randomUUID(),replacement=randomUUID();
const site='https://prisme-droits.vercel.app';
const files=new Map(),temp=randomUUID(),adminPass=randomUUID();
const seed=randomBytes(16);
process.env.PRISME_ADMIN_SEED=seed.toString('hex')+'.'+scryptSync(temp,seed,32,{N:131072,r:8,p:1,maxmem:160*1024*1024}).toString('hex');
const store={
 async read(path){return files.get(path)},
 async write(path,bytes,etag){
  assert.equal(etag,files.get(path)?.etag);
  files.set(path,{path,bytes,etag:randomUUID()});
 },
 async remove(path,etag){
  assert.ok(etag);assert.equal(etag,files.get(path)?.etag);files.delete(path);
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
test('Private directory, invitations, separate administrator, secure session binding, recovery rotation and removal',async()=>{
 const owner={name:'admin',area:'admin'};
 const start=await post('login',{...owner,password:temp});
 assert.ok(start.data.rotate&&!start.data.content);
 assert.equal((await post('issue',{},session(start))).statusCode,403);
 const admin=await post('change',{password:temp,newPassword:adminPass},session(start));
 assert.equal(admin.data.content.lang.fr.guides.length,10);
 assert.equal((await post('login',{...owner,password:temp})).statusCode,401);
 assert.equal((await post('register',{name,password})).statusCode,403);
 const ticket=await post('issue',{},session(admin));
 const invitation=ticket.data.invitation;
 const created=await post('register',{name,password,invitation,admin:true,active:true});
 assert.equal(created.data.admin,false);
 assert.equal(created.data.content.lang.en.guides.length,10);
 assert.equal((await post('issue',{},session(created))).statusCode,403);
 assert.equal((await post('register',{name:'another',password,invitation})).statusCode,403);
 const file=Array.from(files.values()).at(-1);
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
 assert.equal((await post('suspend',{name},session(admin))).statusCode,200);
 assert.equal((await post('profile',{},session(signed))).statusCode,401);
 const locked=await post('login',{name,password});
 assert.ok(!locked.data.active&&!locked.data.content);
 const ticket2=await post('issue',{},session(admin));
 const active=await post('activate',{invitation:ticket2.data.invitation},session(locked));
 assert.equal(active.data.content.lang.es.guides.length,10);
 assert.equal((await post('delete',{password},session(locked))).statusCode,200);
 assert.equal(files.size,1);
});
