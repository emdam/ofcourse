import { readdir, readFile, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import path from "node:path";
const base = process.env.BASE_PATH || "/";
if (!/^\/(?:[A-Za-z0-9_-]+\/)*$/.test(base))
  throw new Error(
    "BASE_PATH debe empezar y terminar con / y contener solo segmentos seguros.",
  );
async function walk(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  return (
    await Promise.all(
      entries.map(async (e) =>
        e.isDirectory()
          ? walk(path.join(dir, e.name))
          : [path.join(dir, e.name)],
      ),
    )
  ).flat();
}
const files = (await walk("dist")).filter((p) => !p.endsWith("sw.js")).sort();
const hash = createHash("sha256");
for (const file of files) hash.update(await readFile(file));
const version = hash.digest("hex").slice(0, 16);
const urls = files.map(
  (file) => base + path.relative("dist", file).split(path.sep).join("/"),
);
const prefix = `ofcourse-${createHash("sha256").update(base).digest("hex").slice(0, 8)}-`;
const source = `const CACHE=${JSON.stringify(prefix + version)};
const PREFIX=${JSON.stringify(prefix)};
const BASE=${JSON.stringify(base)};
const ASSETS=${JSON.stringify(urls)};
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(CACHE);
 try {await cache.addAll(ASSETS.map(url=>new Request(url,{cache:'reload'})));}catch(error){await caches.delete(CACHE);throw error;}
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 // Keep the previous cache for tabs still using the previous build. Prune older builds.
 const previous=(await caches.keys()).filter(name=>name.startsWith(PREFIX)&&name!==CACHE);
 await Promise.all(previous.slice(0,-1).map(name=>caches.delete(name)));
 await self.clients.claim();
})()));
self.addEventListener('message',event=>{
 if(event.data?.type==='SKIP_WAITING')self.skipWaiting();
 if(event.data?.type==='CHECK_OFFLINE')event.waitUntil((async()=>{
  const cache=await caches.open(CACHE);
  let missing=(await Promise.all(ASSETS.map(async url=>(await cache.match(url))?null:url))).filter(Boolean);
  if(missing.length&&event.data.repair){try{await cache.addAll(missing.map(url=>new Request(url,{cache:'reload'})));missing=[];}catch{}}
  event.ports[0]?.postMessage({type:'OFFLINE_STATUS',ready:missing.length===0});
 })());
});
self.addEventListener('fetch',event=>{
 const url=new URL(event.request.url);
 if(event.request.method!=='GET'||url.origin!==self.location.origin||!url.pathname.startsWith(BASE))return;
 // Never cache backend requests.
 if(url.pathname.startsWith('/api/')||url.pathname.startsWith(BASE+'api/'))return;
 if(url.pathname===BASE+'config.json'){
  event.respondWith((async()=>{try{return await fetch(event.request);}catch{return (await caches.open(CACHE)).match(BASE+'config.json');}})());return;
 }
 event.respondWith((async()=>{
  const cache=await caches.open(CACHE);
  if(event.request.mode==='navigate')return (await cache.match(BASE+'index.html'))||fetch(event.request);
  return (await cache.match(url.pathname))||(await caches.match(event.request))||fetch(event.request);
 })());
});
`;
await writeFile("dist/sw.js", source);
console.log(
  `Offline: ${urls.length} archivos, versión ${version}, base ${base}`,
);
