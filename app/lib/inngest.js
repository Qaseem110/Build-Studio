import { Inngest } from 'inngest';
export const inngest=new Inngest({id:'buildstudio'});
export const smoke=inngest.createFunction({id:'studio-connection-test'},{event:'studio/test'},async({step})=>step.run('verify',async()=>({message:'Inngest worker executed'})));
