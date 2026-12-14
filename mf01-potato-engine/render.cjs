// node render.cjs [out.mp4] [w] [h] [fps] [still-seconds...]  (T0/T1 env = chunk)
const http=require('http'),fs=require('fs'),path=require('path'),{spawn}=require('child_process');
const puppeteer=require('puppeteer-core');
const ROOT=__dirname,[,,OUT='out/preview.mp4',w='1080',h='1920',fps='30',...stills]=process.argv;
const TYPES={'.html':'text/html','.js':'text/javascript','.json':'application/json','.ttf':'font/ttf','.glb':'model/gltf-binary'};
const CHROME=process.env.CHROME||['/opt/meta-chromium/chrome','/usr/bin/google-chrome','/usr/bin/chromium','/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find(f=>fs.existsSync(f));
(async()=>{
 const srv=http.createServer((q,r)=>{const f=path.join(ROOT,decodeURIComponent(q.url.split('?')[0]));if(!f.startsWith(ROOT)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end()}
  r.writeHead(200,{'Content-Type':TYPES[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)}).listen(0);
 const port=srv.address().port;
 const LAUNCH=process.env.CHROME_ARGS?JSON.parse(process.env.CHROME_ARGS):['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox','--disable-dev-shm-usage'];
 console.log('chrome',CHROME,'args',LAUNCH.join(' '));
 const browser=await puppeteer.launch({executablePath:CHROME,headless:true,args:LAUNCH});
 const page=await browser.newPage();page.on('pageerror',e=>console.log('PAGE ERROR',e.message));page.on('console',m=>console.log('console:',m.text()));
 page.on('response',r=>{if(r.status()>=400)console.log('HTTP',r.status(),r.url())});
 await page.goto(`http://127.0.0.1:${port}/index.html?w=${w}&h=${h}`);
 await page.waitForFunction('window.ready',{timeout:300000});
 fs.mkdirSync(path.join(ROOT,path.dirname(OUT)),{recursive:true});
 if(stills.length){
  for(const s of stills){const d=await page.evaluate(t=>window.frame(t),+s);const f=path.join(ROOT,path.dirname(OUT),`still-${s}.jpg`);fs.writeFileSync(f,Buffer.from(d.split(',')[1],'base64'));console.log('still',f,JSON.stringify(await page.evaluate(()=>window.__lastAudit)))}
 }else{
  const dur=await page.evaluate(()=>window.DUR),TA=+(process.env.T0||0),TB=+(process.env.T1||dur),n=Math.round((TB-TA)*+fps),t0=Date.now();
  console.log(`render ${TA}-${TB}s ${n} frames ${w}x${h}@${fps}`);
  const ff=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-framerate',fps,'-c:v','mjpeg','-i','-','-c:v','libx264','-crf','17','-preset','veryfast','-pix_fmt','yuv420p',path.join(ROOT,OUT)]);
  const done=new Promise(r=>ff.on('close',r));
  for(let f=0;f<n;f++){const d=await page.evaluate(t=>window.frame(t),TA+f/+fps);if(!ff.stdin.write(Buffer.from(d.split(',')[1],'base64')))await new Promise(r=>ff.stdin.once('drain',r));if(f%60===0)process.stdout.write(`\r${f}/${n}`)}
  ff.stdin.end();const code=await done;console.log(`\n${n} frames in ${((Date.now()-t0)/1000).toFixed(0)}s -> ${OUT} ffmpeg=${code}`);
  if(code)process.exit(code);
 }
 await browser.close();srv.close();
})().catch(e=>{console.error(e);process.exit(1)});
