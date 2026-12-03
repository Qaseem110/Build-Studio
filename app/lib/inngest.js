import { Inngest } from 'inngest';
export const inngest=new Inngest({id:'buildstudio'});
export const smoke=inngest.createFunction({id:'studio-connection-test'},{event:'studio/test'},async({step})=>step.run('verify',async()=>({message:'Inngest worker executed'})));
// No user credentials in event payloads. Only explicit background requests enter Inngest.
import {POST as generate} from '../api/generate/route';
export const buildJob=inngest.createFunction({id:'studio-background-build',retries:0,concurrency:1},{event:'studio/build.requested'},async({event,step})=>step.run('generate-source',async()=>{const r=await generate(new Request('https://studio.internal/generate',{method:'POST',body:JSON.stringify({...event.data,secret:process.env.STUDIO_PASSWORD})}));const result=await r.json();if(!r.ok)throw Error(result.error||'Generation failed');return result;}));
