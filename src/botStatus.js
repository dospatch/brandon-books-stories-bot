const {EmbedBuilder,ActivityType}=require("discord.js");

const STATUS_CHANNEL_ID=process.env.BOT_STATUS_CHANNEL_ID||null;
const STATUS_CHANNEL_NAME="📊・bot-status";
const STATUS_GUILD_ID=process.env.DISCORD_GUILD_ID||"1554728059897118812";
const STATUS_MARKER="BBS:AUTO:BOT-STATUS";
const INTERVAL_MS=60_000;

function duration(seconds){
  const d=Math.floor(seconds/86400),h=Math.floor(seconds%86400/3600),m=Math.floor(seconds%3600/60);
  return [d?d+"d":null,h?h+"h":null,m+"m"].filter(Boolean).join(" ");
}

function makeStatusEmbed(client){
  const ready=client.isReady();
  const ping=client.ws.ping;
  const uptime=ready?Math.floor(process.uptime()):0;
  return new EmbedBuilder()
    .setColor(ready?0x57F287:0xED4245)
    .setTitle(ready?"🟢 Brandon Books & Stories — Bot Online":"🔴 Brandon Books & Stories — Bot Offline")
    .setDescription(ready?"The Discord bot is connected and responding. This panel refreshes automatically.":"The bot process is not currently connected to Discord.")
    .addFields(
      {name:"Connection",value:ready?"🟢 Connected":"🔴 Disconnected",inline:true},
      {name:"Gateway Ping",value:ready&&ping>=0?ping+" ms":"Unavailable",inline:true},
      {name:"Servers",value:String(client.guilds.cache.size),inline:true},
      {name:"Uptime",value:ready?duration(uptime):"Unavailable",inline:true},
      {name:"Commands",value:"Use /help to see available commands.",inline:true},
      {name:"Auto Refresh",value:"Every 60 seconds",inline:true}
    )
    .setFooter({text:STATUS_MARKER})
    .setTimestamp(new Date());
}

async function resolveStatusChannel(client){
  if(STATUS_CHANNEL_ID){
    const configured=await client.channels.fetch(STATUS_CHANNEL_ID).catch(()=>null);
    if(configured?.isTextBased()&&configured.messages)return configured;
    console.warn("[BOT STATUS] Configured channel ID was unavailable; resolving by channel name.");
  }
  const guild=client.guilds.cache.get(STATUS_GUILD_ID)||client.guilds.cache.first();
  if(!guild)return null;
  const channels=await guild.channels.fetch();
  return channels.find(channel=>channel?.name===STATUS_CHANNEL_NAME&&channel.isTextBased()&&channel.messages)||null;
}

async function refreshStatus(client,state){
  if(state.busy)return;
  state.busy=true;
  try{
    const channel=await resolveStatusChannel(client);
    if(!channel){
      console.error("[BOT STATUS] Could not find the text channel",STATUS_CHANNEL_NAME,"in the configured server.");
      return;
    }
    const messages=await channel.messages.fetch({limit:50});
    const existing=messages
      .filter(m=>m.author?.id===client.user.id&&m.embeds?.some(e=>e.footer?.text===STATUS_MARKER))
      .sort((a,b)=>b.createdTimestamp-a.createdTimestamp);
    const embed=makeStatusEmbed(client);
    if(existing.size){
      const [primary,...duplicates]=[...existing.values()];
      await primary.edit({embeds:[embed]});
      if(duplicates.length)console.warn("[BOT STATUS] Older status panels found; leaving them untouched.");
      state.messageId=primary.id;
    }else{
      const sent=await channel.send({embeds:[embed]});
      state.messageId=sent.id;
    }
    console.log("[BOT STATUS] Status panel refreshed in channel",channel.id);
  }catch(error){
    console.error("[BOT STATUS] Could not refresh status panel:",error.message||error);
  }finally{state.busy=false;}
}

function startBotStatus(client){
  const state={busy:false,messageId:null};
  client.user.setPresence({activities:[{name:"Brandon Books & Stories",type:ActivityType.Watching}],status:"online"});
  const tick=()=>refreshStatus(client,state);
  tick();
  const timer=setInterval(tick,INTERVAL_MS);
  timer.unref?.();
  console.log("[BOT STATUS] Automatic status panel enabled; resolving",STATUS_CHANNEL_NAME);
  return timer;
}

module.exports={startBotStatus};
