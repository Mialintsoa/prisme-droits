// Local integration fixture only. The store is empty on each start and never touches Vercel.
import {createServer} from 'node:http';
import {randomBytes,randomUUID,scryptSync} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {extname} from 'node:path';
import {createHandler} from '../api/account.mjs';

process.env.PRISME_KEY=randomBytes(32).toString('hex');
const seed=randomBytes(16);
const temp=process.env.TEST_ADMIN||randomUUID();
process.env.PRISME_ADMIN_SEED=seed.toString('hex')+'.'+scryptSync(temp,seed,32,{N:131072,r:8,p:1,maxmem:160*1024*1024}).toString('hex');
const records=new Map();
const store={
 async read(path){return records.get(path)},
 async write(path,bytes,etag){
  if(records.get(path)?.etag!==etag)throw Error('conflict');
  records.set(path,{bytes,etag:randomUUID()});
 },
 async remove(path,etag){
  if(!etag||records.get(path)?.etag!==etag)throw Error('conflict');
  records.delete(path);
 }
};
const headers=JSON.parse(await readFile(new URL('../vercel.json',import.meta.url))).headers[0].headers;
const types={'.css':'text/css','.html':'text/html','.js':'text/javascript','.svg':'image/svg+xml',
 '.webmanifest':'application/manifest+json','.woff2':'font/woff2','.webp':'image/webp','.png':'image/png'};
let endpoint;
const server=createServer(async(req,res)=>{
 try{
  for(const {key,value} of headers)res.setHeader(key,value);
  if(req.url==='/api/account'){
   const data=[];
   for await(const part of req)data.push(part);
   req.body=JSON.parse(Buffer.concat(data).toString('utf8'));
   return await endpoint(req,res);
  }
  const path=req.url==='/'?'/index.html':req.url;
  if(!/^\/(assets\/)?[\w-]+\.[a-z0-9]+$/.test(path)||!(extname(path) in types))throw Error();
  res.setHeader('Content-Type',types[extname(path)]);
  res.end(await readFile(new URL('../public'+path,import.meta.url)));
 }catch{res.statusCode=404;res.end()}
});
server.listen(0,'127.0.0.1',()=>{
 const url='http://127.0.0.1:'+server.address().port;
 endpoint=createHandler(store,url);
 console.log(url);
});
