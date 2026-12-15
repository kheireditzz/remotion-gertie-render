import { chromium } from 'playwright-core'; import http from 'http'; import fs from 'fs'; import path from 'path';
const root=path.resolve('.');
const srv=http.createServer((q,s)=>{const p=path.join(root,decodeURIComponent(q.url.split('?')[0]));
 if(!fs.existsSync(p)||fs.statSync(p).isDirectory()){s.writeHead(404);return s.end();}
 s.writeHead(200,{'Content-Type':p.endsWith('.js')?'text/javascript':p.endsWith('.ttf')?'font/ttf':'text/html'});
 fs.createReadStream(p).pipe(s);}).listen(0);
await new Promise(r=>srv.on('listening',r));
const b=await chromium.launch({executablePath:process.env.CHROME||undefined,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const pg=await b.newPage({viewport:{width:1080,height:1920}});
pg.on('pageerror',e=>console.log('ERR',e.message));
await pg.goto(`http://localhost:${srv.address().port}/web/thumb.html`);
await pg.waitForFunction(()=>window.ready,null,{timeout:60000});
await pg.screenshot({path:'video-355-falling-star-garden-thumbnail.jpg',type:'jpeg',quality:92});
console.log('thumbnail 1080x1920 ok');await b.close();srv.close();
