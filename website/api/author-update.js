export default async function handler(req,res){
  if(req.method!=="POST"){
    res.statusCode=405;res.setHeader("Allow","POST");
    return res.end(JSON.stringify({ok:false,error:"Method not allowed"}));
  }
  try{
    if(!String(req.headers["content-type"]||"").includes("application/json")){
      res.statusCode=415;return res.end(JSON.stringify({ok:false,error:"Expected application/json"}));
    }
    const chunks=[];for await(const chunk of req)chunks.push(chunk);
    const raw=Buffer.concat(chunks).toString("utf8");
    if(raw.length>15000){res.statusCode=413;return res.end(JSON.stringify({ok:false,error:"Update is too large"}));}
    const body=JSON.parse(raw||"{}");
    const expected=process.env.BBS_AUTHOR_UPDATE_SECRET||process.env.SOCIAL_WEBHOOK_SECRET||"";
    const provided=String(req.headers["x-author-update-secret"]||"");
    if(!expected||provided.length!==expected.length||!require("node:crypto").timingSafeEqual(Buffer.from(provided),Buffer.from(expected))){
      res.statusCode=401;return res.end(JSON.stringify({ok:false,error:"Unauthorized. Enter the authorized author update key."}));
    }
    const title=String(body.title||"").trim().slice(0,200);
    const description=String(body.description||"").trim().slice(0,3500);
    const url=String(body.url||"").trim().slice(0,2000);
    const image=String(body.image||"").trim().slice(0,2000);
    const category=String(body.category||"website").trim().toLowerCase();
    if(!title||description.length<5){res.statusCode=400;return res.end(JSON.stringify({ok:false,error:"Provide a title and update message."}));}
    for(const candidate of [url,image]){
      if(candidate){let parsed;try{parsed=new URL(candidate);}catch{res.statusCode=400;return res.end(JSON.stringify({ok:false,error:"Links must be valid HTTPS URLs."}));}if(parsed.protocol!=="https:"){res.statusCode=400;return res.end(JSON.stringify({ok:false,error:"Links must use HTTPS."}));}}
    }
    const allowed=["website","book","music","youtube","instagram","facebook","tiktok"];
    const source=allowed.includes(category)?category:"website";
    const workerBase=String(process.env.BBS_CLOUDFLARE_WORKER_URL||"https://brandon-books-stories-bot.bjcoleman652.workers.dev").replace(/\/$/,"");
    const response=await fetch(workerBase+"/api/author-update",{method:"POST",headers:{"Content-Type":"application/json","X-Author-Update-Secret":provided},body:JSON.stringify({source,id:"author-"+Date.now(),title,description,url,image,author:"Brandon D. Coleman Jr."})});
    const result=await response.json().catch(()=>({}));
    if(!response.ok||!result.ok){console.error("AUTHOR UPDATE BRIDGE FAILED",response.status);res.statusCode=502;return res.end(JSON.stringify({ok:false,error:"The update could not be delivered to Discord."}));}
    res.statusCode=200;return res.end(JSON.stringify({ok:true,posted:true}));
  }catch(error){console.error("AUTHOR UPDATE API ERROR",error);res.statusCode=400;return res.end(JSON.stringify({ok:false,error:"Unable to post the update right now."}));}
}
