const {EmbedBuilder,ChannelType}=require("discord.js");

const CHANNEL_NAME="📱・social-media";
const CATALOG_MARKER="BBS:MASTER:BOOK-CATALOG";
const SOURCE_CHANNELS={
  instagram:"📸・instagram",
  facebook:"📘・facebook",
  tiktok:"📱・social-media",
  youtube:"▶️・youtube",
  website:"📱・social-media",
  book:"🛒・where-to-buy",
  music:"🎵・music-projects"
};
const SOURCE_LABELS={
  instagram:"📸 Instagram",
  facebook:"📘 Facebook",
  tiktok:"🎵 TikTok",
  youtube:"▶️ YouTube",
  website:"🌐 Website",
  book:"📚 Books"
};
function clean(value,max=1024){return String(value||"").trim().slice(0,max);}
async function findChannel(guild,name){
  return guild.channels.cache.find(x=>x.type===ChannelType.GuildText&&x.name===name)||null;
}
async function alreadyPosted(channel,marker){
  const messages=await channel.messages.fetch({limit:100}).catch(()=>null);
  if(!messages)return false;
  return messages.some(m=>m.author?.id===channel.client.user.id&&m.embeds?.some(e=>e.footer?.text===marker));
}
async function updateMasterCatalog(channel,data){
  const messages=await channel.messages.fetch({limit:100}).catch(()=>null);
  const existing=messages?.find(m=>m.author?.id===channel.client.user.id&&m.embeds?.some(e=>e.footer?.text===CATALOG_MARKER));
  const embed=new EmbedBuilder().setTitle("📚 Brandon Books & Stories — Master Book Catalog")
    .setDescription(clean(data.catalog,4000)||"The master catalog is being prepared.")
    .setFooter({text:CATALOG_MARKER}).setTimestamp(new Date());
  if(data.catalogUrl)embed.setURL(clean(data.catalogUrl,2000));
  if(existing){
    await existing.edit({content:"📚 **Official Master Book Catalog — kept up to date automatically.**",embeds:[embed]});
    return {ok:true,updated:true,messageId:existing.id};
  }
  const created=await channel.send({content:"📚 **Official Master Book Catalog — kept up to date automatically.**",embeds:[embed]});
  await created.pin().catch(error=>console.warn("Could not pin master catalog:",error.message));
  return {ok:true,created:true,messageId:created.id};
}
async function postSocialUpdate(guild,data){
  const source=String(data.source||"website").toLowerCase();
  const id=clean(data.id||data.url||data.title||Date.now(),200);
  const marker="BBS:AUTO:SOCIAL:"+source+":"+id;
  const title=clean(data.title||("New "+(SOURCE_LABELS[source]||"Update")),256);
  const description=clean(data.description||data.text||"Brandon Books & Stories has a new update.",4096);
  const url=clean(data.url,2000);
  const embed=new EmbedBuilder().setTitle((SOURCE_LABELS[source]||"📣 Social Update")+" — "+title)
    .setDescription(description).setFooter({text:marker}).setTimestamp(new Date());
  if(url)embed.setURL(url);
  if(data.image)embed.setImage(clean(data.image,2000));
  if(data.author)embed.addFields({name:"Posted by",value:clean(data.author,256),inline:true});
  const targetNames=[CHANNEL_NAME,SOURCE_CHANNELS[source]||CHANNEL_NAME];
  if(source==="book")targetNames.push("📚・book-library");
  if(data.announcement)targetNames.unshift("📢・announcements");
  const results=[];
  for(const name of [...new Set(targetNames)]){
    const channel=await findChannel(guild,name);
    if(!channel||!channel.isTextBased()){results.push({channel:name,ok:false,reason:"channel not found"});continue;}
    if(source==="book"&&name==="📚・book-library"&&data.catalog){
      try{results.push({channel:name,...await updateMasterCatalog(channel,data)});}
      catch(e){console.error("MASTER CATALOG UPDATE FAILED:",e);results.push({channel:name,ok:false,error:e.message||String(e)});}
      continue;
    }
    const channelMarker=marker+":"+name;
    if(await alreadyPosted(channel,channelMarker)){results.push({channel:name,ok:true,duplicate:true});continue;}
    await channel.send({content:"📣 **New Brandon Books & Stories update!**",embeds:[EmbedBuilder.from(embed).setFooter({text:channelMarker})]});
    results.push({channel:name,ok:true,duplicate:false});
  }
  const posted=results.some(x=>x.ok&&!x.duplicate);
  return {ok:posted||results.every(x=>x.ok&&x.duplicate),duplicate:results.length>0&&results.every(x=>x.ok&&x.duplicate),channels:results};
}
async function handleSocialWebhook(req,res,guilds){
  const expected=process.env.SOCIAL_WEBHOOK_SECRET;
  if(!expected){res.writeHead(503,{"Content-Type":"application/json"});res.end(JSON.stringify({ok:false,error:"SOCIAL_WEBHOOK_SECRET is not configured"}));return;}
  if(req.headers["x-social-webhook-secret"]!==expected){res.writeHead(401,{"Content-Type":"application/json"});res.end(JSON.stringify({ok:false,error:"Unauthorized"}));return;}
  let body="";
  req.on("data",chunk=>{body+=chunk.toString();if(body.length>100000)req.destroy();});
  req.on("end",async()=>{
    try{
      const data=JSON.parse(body||"{}");const results=[];
      for(const guild of guilds.values()){
        try{results.push({guild:guild.id,...await postSocialUpdate(guild,data)});}
        catch(e){console.error("SOCIAL POST FAILED:",e);results.push({guild:guild.id,ok:false,error:e.message||String(e)});}
      }
      const ok=results.some(result=>result.ok);
      res.writeHead(ok?200:400,{"Content-Type":"application/json"});res.end(JSON.stringify({ok,results}));
    }catch(e){res.writeHead(400,{"Content-Type":"application/json"});res.end(JSON.stringify({ok:false,error:"Invalid JSON payload"}));}
  });
}
module.exports={handleSocialWebhook,postSocialUpdate};
