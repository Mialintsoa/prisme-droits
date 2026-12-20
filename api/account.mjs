import {createCipheriv, createDecipheriv, createHash, createHmac, hkdfSync, randomBytes,
  scrypt, timingSafeEqual} from 'node:crypto';
import content from '../server/content.json' with {type:'json'};
import {promisify} from 'node:util';
import {get, put, del, BlobPreconditionFailedError} from '@vercel/blob';

const origin = 'https://prisme-droits.vercel.app';
const lifetime = 1800;
const cookieName = '__Host-prisme';
const derive = promisify(scrypt);
const random = () => randomBytes(32).toString('base64url');
const digest = value => createHash('sha256').update(value).digest('hex');
const equal = (a,b) => a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b));
const namePattern = /^[a-zA-Z0-9._-]{3,30}$/;
const tokenPattern = /^[a-zA-Z0-9_-]{43}$/;
const passwordOK = p => typeof p==='string' && [...p].length>=15 && p.length<=128;
const clients = new Map();
let running=0;

async function verifier(password, salt){
  // OWASP scrypt parameters. Bound concurrent memory use on each function instance.
  return (await derive(password, Buffer.from(salt,'hex'), 32,
    {N:131072,r:8,p:1,maxmem:160*1024*1024})).toString('hex');
}

function keys(){
  const secret=process.env.PRISME_KEY;
  if(!/^[a-f0-9]{64}$/.test(secret||''))throw Error('configuration');
  const key=purpose=>Buffer.from(hkdfSync('sha256',Buffer.from(secret,'hex'),'prisme-v1',purpose,32));
  return {path:key('path'), encryption:key('account'), throttle:key('limit')};
}

function seal(path,record,key){
  const iv=randomBytes(12);
  const cipher=createCipheriv('aes-256-gcm',key,iv);
  cipher.setAAD(Buffer.from(path));
  const data=Buffer.concat([cipher.update(JSON.stringify(record),'utf8'),cipher.final()]);
  return Buffer.concat([iv,cipher.getAuthTag(),data]);
}
function unseal(path,bytes,key){
  const decipher=createDecipheriv('aes-256-gcm',key,bytes.subarray(0,12));
  decipher.setAAD(Buffer.from(path));
  decipher.setAuthTag(bytes.subarray(12,28));
  return JSON.parse(Buffer.concat([decipher.update(bytes.subarray(28)),decipher.final()]).toString('utf8'));
}

const blobs={
  async read(path){
    const result=await get(path,{access:'private',useCache:false});
    if(!result)return null;
    if(result.statusCode!==200||!result.blob.etag)throw Error('read');
    return {bytes:Buffer.from(await new Response(result.stream).arrayBuffer()),etag:result.blob.etag};
  },
  async write(path,bytes,etag){
    await put(path,bytes,{access:'private',contentType:'application/octet-stream',addRandomSuffix:false,
      ...(etag?{ifMatch:etag}:{allowOverwrite:false})});
  },
  async remove(path,etag){await del(path,{ifMatch:etag})}
};

function allowed(req,key,action){
  const ip=req.headers['x-vercel-forwarded-for']||req.socket?.remoteAddress||'unknown';
  const id=createHmac('sha256',key).update(ip).digest('hex');
  const now=Date.now();
  if(clients.size>4096)for(const [k,v] of clients)if(v.until<=now)clients.delete(k);
  const prev=clients.get(id);
  const bucket=prev?.until>now?prev:{count:0,creates:0,until:now+60000};
  if(!prev&&clients.size>8192)return false;
  clients.set(id,bucket);
  return ++bucket.count<=40 && (action!=='register'||++bucket.creates<=5);
}
function cookie(value,seconds=lifetime){
  return cookieName+'='+value+'; Path=/; Max-Age='+seconds+'; HttpOnly; Secure; SameSite=Strict';
}
function sessionFrom(req){
  const raw=(req.headers.cookie||'').split(';').map(s=>s.trim()).find(s=>s.startsWith(cookieName+'='));
  const [id,token]=(raw?.slice(cookieName.length+1)||'').split('.');
  const tab=req.headers['x-prisme-tab'];
  return /^[a-f0-9]{64}$/.test(id)&&tokenPattern.test(token)&&tokenPattern.test(tab)
    ?{id,hash:digest(token+'.'+tab)}:null;
}
function publicProfile(account,includeContent=true){
  const active=account.active===true&&!account.rotate;
  return {name:account.name,saved:active?account.saved:[],expires:account.session.expires,
    active,admin:account.admin===true,rotate:!!account.rotate,
    content:active&&includeContent?content:undefined};
}
function adminSeed(){
  // Only a salted verifier lives in the deployment settings. Initial access requires rotation.
  const [salt,hash]=(process.env.PRISME_ADMIN_SEED||'').split('.');
  if(!/^[a-f0-9]{32}$/.test(salt)||!/^[a-f0-9]{64}$/.test(hash))return null;
  return {name:'admin',salt,hash,admin:true,active:true,rotate:true,saved:[]};
}
async function redeem(store,key,value){
  if(typeof value!=='string'||!tokenPattern.test(value))return false;
  const path='invites/'+digest(value)+'.bin';
  const ticket=await store.read(path);
  if(!ticket||unseal(path,ticket.bytes,key).until<=Date.now())return false;
  // Only the request that successfully consumes this exact version may grant access.
  await store.remove(path,ticket.etag);
  return true;
}

// Only the official origin can make account requests. No credentials in URLs or logs.
export function createHandler(store=blobs,site=origin){
  return async function handle(req,res){
    const send=(status,data)=>{res.statusCode=status;res.end(JSON.stringify(data))};
    const fail=(status,error)=>send(status,{error});
    res.setHeader('Content-Type','application/json; charset=utf-8');
    res.setHeader('Cache-Control','private, no-store');
    res.setHeader('X-Content-Type-Options','nosniff');
    if(req.method!=='POST'){res.setHeader('Allow','POST');return fail(405,'invalid')}
    if(req.headers.origin!==site||req.headers['x-prisme']!=='1'||
       (req.headers['sec-fetch-site']&&req.headers['sec-fetch-site']!=='same-origin'))return fail(403,'invalid');
    if(req.headers['content-type']?.split(';')[0]!=='application/json'||
       Number(req.headers['content-length'])>4096)return fail(400,'invalid');
    let input;
    try{input=req.body;if(!input||typeof input!=='object'||Buffer.byteLength(JSON.stringify(input))>4096)throw Error()}
    catch{return fail(400,'invalid')}
    const {action,name,password,code,guide,save,invitation}=input;
    const auth=['login','register','recover'].includes(action);
    if(!auth&&!['profile','logout','delete','bookmark','change','issue','activate','suspend'].includes(action))return fail(400,'invalid');
    try{
      const key=keys();
      if(action!=='logout'&&!allowed(req,key.throttle,action))return fail(429,'slow');
      if(auth&&(typeof name!=='string'||!namePattern.test(name)))return fail(400,'badName');
      if(((auth||action==='delete'||action==='change')&&!passwordOK(password))||
         (action==='change'&&!passwordOK(input.newPassword)))return fail(400,'badPassword');
      if(action==='recover'&&(typeof code!=='string'||!tokenPattern.test(code)))return fail(401,'denied');
      const current=auth?null:sessionFrom(req);
      if(!auth&&!current)return fail(401,'expired');
      const userID=alias=>createHmac('sha256',key.path).update(alias.toLowerCase()).digest('hex');
      const adminID=userID('admin:protected:v1'); // Outside the username alphabet.
      const adminLogin=auth&&input.area==='admin';
      if(adminLogin&&(name!=='admin'||action==='register'))return fail(401,'denied');
      if(action==='register'&&name.toLowerCase()==='admin')return fail(409,'taken');
      const id=auth?(adminLogin?adminID:userID(name)):current.id;
      const path='v1/'+id+'.bin';
      const file=await store.read(path);
      let account=file?unseal(path,file.bytes,key.encryption):null;
      if(!file&&adminLogin&&action==='login')account=adminSeed();
      const write=()=>store.write(path,seal(path,account,key.encryption),file?.etag);
      if(!auth&&(!account?.session?.v2||account.session.expires<=Date.now()||
          !equal(current.hash,account.session.hash)))return fail(401,'expired');

      if(action==='profile')return send(200,publicProfile(account));
      if(action==='logout'){
        account.session=null;
        await write();
        res.setHeader('Set-Cookie',cookie('',0));
        return send(200,{ok:true});
      }
      if(action==='issue'||action==='suspend'){
        if(id!==adminID||!account.admin||account.rotate||!account.active)return fail(403,'denied');
        if(action==='issue'){
          const invitation=random(),until=Date.now()+7*86400000;
          const path='invites/'+digest(invitation)+'.bin';
          await store.write(path,seal(path,{until},key.encryption));
          return send(200,{invitation,until});
        }
        if(typeof name!=='string'||!namePattern.test(name))return fail(400,'badName');
        const memberPath='v1/'+userID(name)+'.bin';
        const memberFile=await store.read(memberPath);
        if(!memberFile)return fail(404,'notFound');
        const member=unseal(memberPath,memberFile.bytes,key.encryption);
        member.active=false;
        member.session=null;
        await store.write(memberPath,seal(memberPath,member,key.encryption),memberFile.etag);
        return send(200,{ok:true});
      }
      if(action==='activate'){
        if(account.admin||account.active||!await redeem(store,key.encryption,invitation))return fail(403,'badInvite');
        account.active=true;
        await write();
        return send(200,publicProfile(account));
      }
      if(action==='bookmark'){
        if(!account.active||account.rotate)return fail(403,'denied');
        if(!Number.isInteger(guide)||guide<0||guide>9||typeof save!=='boolean')return fail(400,'invalid');
        account.saved=account.saved.filter(n=>n!==guide);
        if(save)account.saved.push(guide);
        await write();
        return send(200,publicProfile(account,false));
      }
      if(running>=4)return fail(429,'slow');
      const newPassword=action==='register'||action==='recover';
      const salt=(!newPassword&&account?.salt)||randomBytes(16).toString('hex');
      let hash;
      running++;
      try{hash=await verifier(password,salt)}finally{running--}
      if(action==='register'){
        if(account)return fail(409,'taken');
        if(!await redeem(store,key.encryption,invitation))return fail(403,'badInvite');
        account={name,saved:[],active:true};
      }else{
        if(!account)return fail(401,'denied');
        if(action==='recover'){
          if(!account.recovery||!equal(account.recovery,digest(code)))return fail(401,'denied');
        }else{
          const now=Date.now();
          if(account.blockedUntil>now)return fail(429,'slow');
          if(!equal(hash,account.hash)){
            account.failed=(account.failed||0)+1;
            if(account.failed>=5){account.failed=0;account.blockedUntil=now+300000}
            await write();
            return fail(401,'denied');
          }
        }
      }
      if(action==='delete'){
        if(id===adminID||account.admin)return fail(403,'denied');
        await store.remove(path,file.etag);
        res.setHeader('Set-Cookie',cookie('',0));
        return send(200,{ok:true});
      }
      let recovery;
      if(action==='change'){
        if(input.newPassword===password)return fail(400,'different');
        account.rotate=false;
        const newSalt=randomBytes(16).toString('hex');
        running++;
        try{hash=await verifier(input.newPassword,newSalt)}finally{running--}
        account.salt=newSalt;
      }
      if(newPassword||action==='change'){
        recovery=random();
        if(newPassword)account.salt=salt;
        Object.assign(account,{hash,recovery:digest(recovery)});
      }
      const token=random(),tab=random();
      account.session={v2:true,hash:digest(token+'.'+tab),expires:Date.now()+lifetime*1000};
      account.failed=0;account.blockedUntil=0;
      await write();
      res.setHeader('Set-Cookie',cookie(id+'.'+token));
      return send(200,{...publicProfile(account),tab,recovery});
    }catch(error){
      if(error instanceof BlobPreconditionFailedError)return fail(409,'conflict');
      // Never log a request, a storage path, an SDK response or a credential.
      console.error('Prisme account service unavailable');
      return fail(503,'unavailable');
    }
  };
}
export default createHandler();
