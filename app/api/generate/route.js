export const maxDuration=60;
export async function POST(req){
 try{
 const {prompt,files,secret}=await req.json();
 if(!process.env.STUDIO_PASSWORD || secret!==process.env.STUDIO_PASSWORD)return Response.json({error:'Invalid studio password or server password not configured.'},{status:401});
 if(!process.env.OPENAI_API_KEY)return Response.json({error:'OPENAI_API_KEY is missing.'},{status:503});
 if(typeof prompt!=='string'||!prompt.trim()||prompt.length>12000)return Response.json({error:'Invalid prompt.'},{status:400});
 const context=JSON.stringify(files||{});if(context.length>150000)return Response.json({error:'Project exceeds this MVP context limit.'},{status:413});
 const r=await fetch('https://api.openai.com/v1/responses',{method:'POST',headers:{Authorization:'Bearer '+process.env.OPENAI_API_KEY,'Content-Type':'application/json'},body:JSON.stringify({model:process.env.OPENAI_MODEL||'gpt-5-mini',instructions:'You are a professional web developer. Build a functional responsive browser application using plain HTML, CSS and JavaScript. Return JSON with message, files (array of objects with path and content), and deleted (array of paths). Always include index.html for new projects. Use style.css and script.js as needed, linked by relative paths. For edits return only modified files and preserve existing functionality. Do not claim external integrations are working unless implemented. Never include secrets. No markdown fences. Keep files concise. Browser preview has no backend or npm runtime.',input:JSON.stringify({request:prompt,currentFiles:files||{}}),max_output_tokens:16000,text:{format:{type:'json_schema',name:'project_update',strict:true,schema:{type:'object',properties:{message:{type:'string'},files:{type:'array',items:{type:'object',properties:{path:{type:'string'},content:{type:'string'}},required:['path','content'],additionalProperties:false}},deleted:{type:'array',items:{type:'string'}}},required:['message','files','deleted'],additionalProperties:false}}}})});
 const data=await r.json();if(!r.ok)return Response.json({error:data.error?.message||'OpenAI request failed'},{status:502});
 const output=data.output?.flatMap(x=>x.content||[]).find(x=>x.type==='output_text')?.text;if(!output||data.status==='incomplete')throw new Error('AI output incomplete. Try a smaller task.');
 const result=JSON.parse(output);for(const f of result.files){if(!/^[a-zA-Z0-9_-]+\.(html|css|js|json|md|txt)$/.test(f.path))throw new Error('Unsupported file path: '+f.path);}return Response.json(result);
 }catch(e){return Response.json({error:e.message||'Generation failed'},{status:500});}
}
