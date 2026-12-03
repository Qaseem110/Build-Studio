import {validateSupabase} from '../../lib/supabase-config';
import {isImagePath,imageData,assetBase64} from '../../lib/assets';
import { Sandbox } from '@vercel/sandbox';
import { randomUUID } from 'node:crypto';
import { allowed } from '../../lib/import-files';
export const maxDuration=60;
const prefix='studio-v4-';
const clean=s=>String(s||'').slice(-16000);
const reply=(body,status=200)=>Response.json(body,{status});
function entries(files){if(!files||typeof files!=='object'||Array.isArray(files))throw Error('Invalid project');const list=Object.entries(files);if(!list.length||list.length>300||JSON.stringify(files).length>1500000||list.some(([p,c])=>!allowed(p)||typeof c!=='string'||(isImagePath(p)&&!imageData(p,c))))throw Error('Project exceeds supported source limits or has invalid paths');return list;}
export async function POST(req){let sb,keep=false;try{const {secret,action,files,name,command,supabase}=await req.json();if(!process.env.STUDIO_PASSWORD||secret!==process.env.STUDIO_PASSWORD)return reply({error:'Invalid studio password'},401);
if(action==='stop'||action==='command'){
 if(typeof name!=='string'||!/^studio-v4-[0-9a-f-]{36}$/.test(name))return reply({error:'Invalid sandbox name'},400);
 sb=await Sandbox.get({name});if(action==='stop'){await sb.stop();sb=null;return reply({message:'Sandbox stopped'});}
 keep=true;const text=String(command||'').trim();if(!text||text.length>1000)throw Error('Enter a command of up to 1000 characters.');const result=await sb.runCommand({cmd:'sh',args:['-lc',text],cwd:'/vercel/sandbox'});return reply({exitCode:result.exitCode,output:clean((await result.stdout())+'\n'+(await result.stderr()))});
}
if(!['check','start'].includes(action))return reply({error:'Unknown action'},400);
const list=entries(files),full=Boolean(files['package.json']);if(action==='start'&&!full)throw Error('Static HTML uses the browser preview.');
if(full){const pkg=JSON.parse(files['package.json']);if(!pkg.dependencies?.next&&!pkg.devDependencies?.next)throw Error('Live runtime currently supports Next.js projects only.');}
const config=supabase&&full?validateSupabase(supabase):null;const env=config?{NEXT_PUBLIC_SUPABASE_URL:config.url,NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY:config.key,NEXT_PUBLIC_SUPABASE_ANON_KEY:config.key}:{};if(config&&action==='start'&&(!/^[a-z0-9][a-z0-9.-]+[a-z0-9]$/i.test(config.hostname)||!/[a-z]/i.test(config.hostname)||!config.hostname.includes('.')||/\.(local|internal|localhost)$/i.test(config.hostname)))throw Error('Sandbox preview needs a public HTTPS DNS hostname. Local/private Supabase can still be tested from your own browser.');const sandboxName=prefix+randomUUID();sb=await Sandbox.create({name:sandboxName,persistent:false,env,timeout:action==='start'?600000:120000,ports:action==='start'?[3000]:[],networkPolicy:full?{allow:{'registry.npmjs.org':[]}}:'deny-all'});
await sb.writeFiles(list.map(([path,content])=>({path:'/vercel/sandbox/'+path,content:isImagePath(path)?Buffer.from(assetBase64(content),'base64'):Buffer.from(content)})));
let output='Sandbox started.\n';async function run(cmd,args){const r=await sb.runCommand({cmd,args,cwd:'/vercel/sandbox'});output+=`$ ${cmd} ${args.join(' ')}\n`+clean((await r.stdout())+'\n'+(await r.stderr()))+'\n';return r.exitCode;}
if(!full){if(!files['index.html'])return reply({exitCode:1,output:'Missing index.html'});for(const [path] of list.filter(([p])=>/\.(?:js|mjs|cjs)$/.test(p))){const code=await run('node',['--check','/vercel/sandbox/'+path]);if(code!==0)return reply({exitCode:code,output:clean(output)});}return reply({exitCode:0,output:clean(output+'Static entry exists; standalone JavaScript syntax checks passed. Browser functionality and inline scripts were not tested.')});}
const install=await run('npm',['install','--ignore-scripts','--no-audit','--no-fund','--registry=https://registry.npmjs.org']);if(install!==0)return action==='start'?reply({error:clean(output)},422):reply({exitCode:install,output:clean(output)});
await sb.update({networkPolicy:config&&action==='start'?{allow:{[config.hostname]:[]}}:'deny-all'});
if(action==='check'){const code=await run('node',['node_modules/next/dist/bin/next','build']);return reply({exitCode:code,output:clean(output)});}
await sb.runCommand({cmd:'node',args:['node_modules/next/dist/bin/next','dev','--hostname','0.0.0.0','--port','3000'],cwd:'/vercel/sandbox',detached:true});
// Wait for the listening socket, not for a successful application render.
const ready=await sb.runCommand({cmd:'node',args:['-e',`const net=require('node:net');let i=0;function test(){const s=net.connect(3000,'127.0.0.1');s.on('connect',()=>{s.end();process.exit(0)});s.on('error',()=>{s.destroy();if(++i>=20)process.exit(1);setTimeout(test,500)})}test()`]});if(ready.exitCode!==0)throw Error('Development server did not open port 3000. Run checks and inspect logs.');
keep=true;return reply({name:sandboxName,url:sb.domain(3000),output:clean(output+'Development port ready. Preview may expire after 10 minutes; stop when finished.')});
}catch(e){return reply({error:clean(e.message||'Sandbox failed')},500)}finally{if(sb&&!keep)try{await sb.stop()}catch{}}}
