const {EmbedBuilder,ChannelType}=require("discord.js");

const TIME_ZONE=process.env.COMMUNITY_AUTOMATION_TIMEZONE||"America/Chicago";
const CHECK_INTERVAL_MS=60_000;
const PROMPT_CHANNELS=["💬・book-discussions","📚・book-discussion","💭・general-chat"];
const PROMPTS=[
  "Which book, story, or character has stayed with you the longest—and why?",
  "What is one lesson from a book that you still carry into everyday life?",
  "When you read a story about family or memories, what makes it feel meaningful to you?",
  "What helps you keep going when a goal takes longer than expected?",
  "If you could ask an author one question about their writing process, what would it be?",
  "What makes you pick up a book: its cover, title, description, or a recommendation?",
  "Share a quote, idea, or moment from a book that encouraged you (please keep quotes brief).",
  "What kind of story or topic would you like to see Brandon Books & Stories explore next?"
];

function localParts(date=new Date()){
  const parts=new Intl.DateTimeFormat("en-US",{
    timeZone:TIME_ZONE,weekday:"short",year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",hourCycle:"h23"
  }).formatToParts(date);
  return Object.fromEntries(parts.filter(p=>p.type!=="literal").map(p=>[p.type,p.value]));
}

function mondayKey(parts){
  const weekday={Mon:0,Tue:1,Wed:2,Thu:3,Fri:4,Sat:5,Sun:6}[parts.weekday];
  const d=new Date(Date.UTC(Number(parts.year),Number(parts.month)-1,Number(parts.day)));
  d.setUTCDate(d.getUTCDate()-weekday);
  return d.toISOString().slice(0,10);
}

async function publishWeeklyPrompt(guild,key){
  const channel=guild.channels.cache.find(c=>c.type===ChannelType.GuildText&&PROMPT_CHANNELS.includes(c.name));
  if(!channel)return {ok:false,reason:"No existing reader discussion channel found."};
  const marker="BBS:AUTO:WEEKLY-READER-PROMPT:"+key;
  const recent=await channel.messages.fetch({limit:50}).catch(error=>{
    console.warn("[COMMUNITY AUTOMATION] Could not inspect recent messages:",error.message);
    return null;
  });
  if(!recent)return {ok:false,reason:"Could not verify duplicate protection; skipped this run."};
  if(recent.some(m=>m.author?.id===guild.client.user.id&&m.embeds?.some(e=>e.footer?.text===marker))){
    return {ok:true,duplicate:true,channelId:channel.id};
  }
  const epochWeek=Math.floor(Date.parse(key+"T00:00:00Z")/604800000);
  const prompt=PROMPTS[((epochWeek%PROMPTS.length)+PROMPTS.length)%PROMPTS.length];
  const embed=new EmbedBuilder()
    .setColor(0xC9A45C)
    .setTitle("📚 Weekly Reader Question")
    .setDescription(prompt+"\n\nJoin the conversation below. Everyone is welcome, and please keep replies respectful.")
    .setFooter({text:marker})
    .setTimestamp(new Date());
  await channel.send({content:"💬 **A new weekly question is here!**",embeds:[embed]});
  return {ok:true,duplicate:false,channelId:channel.id};
}

function startCommunityAutomation(client){
  let running=false;
  const completed=new Set();
  const lastAttempt=new Map();
  const tick=async()=>{
    if(running||!client.isReady())return;
    const parts=localParts();
    if(parts.weekday!=="Mon"||Number(parts.hour)<10)return;
    running=true;
    const key=mondayKey(parts);
    try{
      for(const guild of client.guilds.cache.values()){
        const guildKey=guild.id+":"+key;
        if(completed.has(guildKey)||(Date.now()-(lastAttempt.get(guildKey)||0)<15*60_000))continue;
        lastAttempt.set(guildKey,Date.now());
        try{
          const result=await publishWeeklyPrompt(guild,key);
          console.log("[COMMUNITY AUTOMATION] weekly prompt",guild.id,result);
          if(result.ok)completed.add(guildKey);
        }catch(error){
          console.error("[COMMUNITY AUTOMATION] weekly prompt failed",guild.id,error.message||error);
        }
      }
    }finally{running=false;}
  };
  const timer=setInterval(tick,CHECK_INTERVAL_MS);
  timer.unref?.();
  tick();
  console.log("[COMMUNITY AUTOMATION] Weekly reader question enabled; Mondays at 10:00 "+TIME_ZONE+".");
  return timer;
}

module.exports={startCommunityAutomation};
