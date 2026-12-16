const json=(data,status=200)=>new Response(JSON.stringify(data),{status,headers:{"content-type":"application/json; charset=utf-8","cache-control":"no-store"}});
const secureEqual=(a,b)=>{if(!a||!b||a.length!==b.length)return false;let d=0;for(let i=0;i<a.length;i++)d|=a.charCodeAt(i)^b.charCodeAt(i);return d===0;};
async function readBody(request,max=15000){if(!request.headers.get("content-type")?.includes("application/json"))throw Object.assign(new Error("Expected application/json"),{status:415});const text=await request.text();if(text.length>max)throw Object.assign(new Error("Request is too large"),{status:413});try{return JSON.parse(text||"{}")}catch{throw Object.assign(new Error("Invalid JSON"),{status:400})}}
function botEndpoint(base,path){
 const parsed=new URL(base);
 let pathname=parsed.pathname;while(pathname.endsWith("/"))pathname=pathname.slice(0,-1);
 let root=pathname;for(const suffix of ["/social/webhook","/reviews/webhook"]){if(root.endsWith(suffix)){root=root.slice(0,-suffix.length);break;}}
 parsed.pathname=root+"/"+path;
 return parsed.toString();
}
async function forward(env,path,payload){
 const base=String(env.BBS_BOT_WEBHOOK_URL||"");
 if(!base)return json({ok:false,error:"Bot webhook endpoint is not configured."},503);
 const secret=String(env.SOCIAL_WEBHOOK_SECRET||"");
 if(!secret)return json({ok:false,error:"The Render social webhook secret is not configured on this Worker."},503);
 let url;
 try{
  url=path==="reviews/webhook"&&env.BBS_BOT_REVIEW_WEBHOOK_URL
   ?new URL(env.BBS_BOT_REVIEW_WEBHOOK_URL).toString()
   :botEndpoint(base,path);
 }catch{return json({ok:false,error:"Bot webhook endpoint is invalid."},500)}
 let parsed;
 try{parsed=new URL(url)}catch{return json({ok:false,error:"Bot webhook endpoint is invalid."},500)}
 if(parsed.protocol!=="https:")return json({ok:false,error:"Bot webhook endpoint must use HTTPS."},500);
 const response=await fetch(url,{method:"POST",headers:{"content-type":"application/json","x-social-webhook-secret":secret},body:JSON.stringify(payload)});
 const result=await response.json().catch(()=>({}));
 if(!response.ok||!result.ok)return json({ok:false,error:result.error||"The request could not be delivered to Discord.",details:result.results||undefined},response.status>=400?response.status:502);
 return json({ok:true});
}
async function review(request,env){const body=await readBody(request,12000);if(String(body.website||"").trim())return json({ok:true});const payload={name:String(body.name||"Anonymous Reader").trim().slice(0,100),book:String(body.book||"").trim().slice(0,200),rating:Number(body.rating),review:String(body.review||"").trim().slice(0,1500),favorite:String(body.favorite||"Not provided.").trim().slice(0,800),discordUsername:String(body.discordUsername||"").trim().replace(/^@/,"").slice(0,100)};if(!payload.book||!Number.isInteger(payload.rating)||payload.rating<1||payload.rating>5||payload.review.length<10)return json({ok:false,error:"Please provide a book, a 1–5 rating, and a review of at least 10 characters."},400);if(!env.SOCIAL_WEBHOOK_SECRET)return json({ok:false,error:"Review relay is not configured."},503);return forward(env,"reviews/webhook",payload)}
async function authorUpdate(request,env){const body=await readBody(request,15000);const expected=env.BBS_AUTHOR_UPDATE_SECRET||env.SOCIAL_WEBHOOK_SECRET;const supplied=request.headers.get("x-author-update-secret")||"";if(!secureEqual(supplied,expected||""))return json({ok:false,error:"Unauthorized."},401);const title=String(body.title||"").trim().slice(0,200),description=String(body.description||"").trim().slice(0,3500),url=String(body.url||"").trim().slice(0,2000),image=String(body.image||"").trim().slice(0,2000);if(!title||description.length<5)return json({ok:false,error:"Provide a title and update message."},400);for(const candidate of [url,image])if(candidate){try{if(new URL(candidate).protocol!=="https:")throw 0}catch{return json({ok:false,error:"Links must be valid HTTPS URLs."},400)}}const categories=["website","book","music","youtube","instagram","facebook","tiktok"];const source=categories.includes(String(body.category||"website").toLowerCase())?String(body.category||"website").toLowerCase():"website";if(!env.SOCIAL_WEBHOOK_SECRET)return json({ok:false,error:"Author update relay is not configured."},503);return forward(env,"social/webhook",{source,id:"author-"+Date.now(),title,description,url,image,author:"Brandon D. Coleman Jr.",announcement:true})}
export default {async fetch(request,env){const path=new URL(request.url).pathname;if(request.method!=="POST")return json({ok:false,error:"Method not allowed."},405);try{if(path==="/api/review")return await review(request,env);if(path==="/api/author-update")return await authorUpdate(request,env);return json({ok:false,error:"Not found."},404)}catch(error){return json({ok:false,error:error.message||"Unable to process request."},error.status||400)}}};