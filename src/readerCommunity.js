const {SlashCommandBuilder,EmbedBuilder,ChannelType,MessageFlags}=require("discord.js");
const SITE=process.env.WEBSITE_URL||"https://brandon-books-stories-bot-website.vercel.app/";
const STAFF=["👑 Owner","🛠️ Administrator","🛡️ Moderator","✍️ Author Team"];
const BOOKS=[
"Foundations","Part 2 — Continuing the Journey","The Journey Continues","The Memories We Carry Forward",
"The Journey Continues","The Pages Still Waiting","The Legacy of Her Love — The Memories, Lessons, and Love That Never Fade",
"The Next Good Step — Keep Going… God’s Plan is Worth It"
];
const commands=[
new SlashCommandBuilder().setName("reading-room").setDescription("Open the Brandon Books & Stories Reading Room."),
new SlashCommandBuilder().setName("reading-challenge").setDescription("Launch a reader challenge (staff only).")
 .addStringOption(o=>o.setName("title").setDescription("Challenge name").setRequired(true).setMaxLength(100))
 .addStringOption(o=>o.setName("goal").setDescription("Reading goal and participation instructions").setRequired(true).setMaxLength(900))
 .addStringOption(o=>o.setName("duration").setDescription("Challenge timeframe").setRequired(true).addChoices({name:"7 days",value:"7 days"},{name:"14 days",value:"14 days"},{name:"30 days",value:"30 days"},{name:"Custom",value:"Custom"})),
new SlashCommandBuilder().setName("reading-checkin").setDescription("Share a reading challenge check-in.")
 .addStringOption(o=>o.setName("book").setDescription("Book you're reading").setRequired(true).addChoices(...BOOKS.map((b,n)=>({name:"Book "+(n+1)+": "+b.slice(0,90),value:"Book "+(n+1)+": "+b}))))
 .addIntegerOption(o=>o.setName("progress").setDescription("Pages or chapters completed (optional)").setRequired(false).setMinValue(1).setMaxValue(10000))
 .addStringOption(o=>o.setName("reflection").setDescription("A short thought or reading reflection (optional)").setRequired(false).setMaxLength(500)),
new SlashCommandBuilder().setName("vip-spotlight").setDescription("Celebrate a VIP reader (staff only).")
 .addUserOption(o=>o.setName("member").setDescription("Reader to celebrate").setRequired(true))
 .addStringOption(o=>o.setName("recognition").setDescription("Reason for recognition").setRequired(false).setMaxLength(500))
].map(c=>c.toJSON());
function isStaff(i){return i.guild?.ownerId===i.user.id||Boolean(process.env.OWNER_ID&&i.user.id===process.env.OWNER_ID)||Boolean(i.member?.roles?.cache?.some(r=>STAFF.includes(r.name)));}
function findText(guild,names){return guild.channels.cache.find(c=>c.type===ChannelType.GuildText&&names.includes(c.name))||null;}
function card(title,description){return new EmbedBuilder().setColor(0xC9A45C).setTitle(title).setDescription(description).setFooter({text:"Brandon D. Coleman Jr. • Books & Stories"}).setTimestamp();}
async function handleReaderCommunity(i){
 if(!i.isChatInputCommand()||!commands.some(c=>c.name===i.commandName))return false;
 const n=i.commandName;
 if(!i.guild)return i.reply({content:"Please use this reader command inside the Brandon Books & Stories Discord server.",flags:MessageFlags.Ephemeral});
 if(n==="reading-room"){
  const rooms=[["📚 Book discussions",["💬・book-discussions","📚・book-discussion"]],["⭐ Reader reviews",["⭐・reader-reviews"]],["🗓️ Reading challenges",["🗓️・reading-challenges"]],["🏆 Reader spotlight",["🏆・reader-spotlight"]],["✍️ Author updates",["✍️・author-updates"]]];
  const links=rooms.map(([label,names])=>{const c=findText(i.guild,names);return label+(c?" — <#"+c.id+">":" — visit the server channel list");}).join("\n");
  return i.reply({embeds:[card("📖 Brandon’s Reading Room","Welcome, readers! Gather around for book conversations, reader reviews, monthly challenges, and community milestones.\n\n"+links+"\n\n📚 **Browse the full eight-book collection:** "+SITE+"#books\n⭐ **Share an honest review:** use /review\n💡 **Send ideas:** use /feedback")],flags:MessageFlags.Ephemeral});
 }
 if(n==="reading-challenge"){
  if(!isStaff(i))return i.reply({content:"🔒 This challenge command is reserved for authorized staff.",flags:MessageFlags.Ephemeral});
  const title=i.options.getString("title",true),goal=i.options.getString("goal",true),duration=i.options.getString("duration",true);
  const target=findText(i.guild,["🗓️・reading-challenges","🎊・community-events","🎊・events-and-giveaways"])||i.channel;
  if(!target?.isTextBased())return i.reply({content:"I couldn't find a text channel for reading challenges.",flags:MessageFlags.Ephemeral});
  const e=card("📚 READER CHALLENGE: "+title,"**Duration:** "+duration+"\n\n**Your goal**\n"+goal+"\n\n**How to join**\nReply in this channel with your starting book, then use /reading-checkin to share your progress. Encourage fellow readers and keep the conversation kind.\n\n🌟 Every reader and every page counts!");
  await target.send({content:"📖 **The Reading Room challenge is open!**",embeds:[e]});
  return i.reply({content:"✅ Challenge posted in <#"+target.id+">.",flags:MessageFlags.Ephemeral});
 }
 if(n==="reading-checkin"){
  const book=i.options.getString("book",true),progress=i.options.getInteger("progress"),reflection=i.options.getString("reflection");
  const target=findText(i.guild,["🗓️・reading-challenges","💬・book-discussions","📚・book-discussion"])||i.channel;
  const description="<@"+i.user.id+"> checked in with **"+book+"**."+(progress?"\n📈 **Progress:** "+progress+" pages/chapters":"")+(reflection?"\n💭 **Reflection:** "+reflection:"")+"\n\nKeep turning those pages!";
  await target.send({embeds:[card("📖 Reader Check-In",description)]});
  return i.reply({content:"✅ Your reading check-in was shared in <#"+target.id+">.",flags:MessageFlags.Ephemeral});
 }
 if(n==="vip-spotlight"){
  if(!isStaff(i))return i.reply({content:"🔒 This spotlight command is reserved for authorized staff.",flags:MessageFlags.Ephemeral});
  const member=i.options.getUser("member",true),recognition=i.options.getString("recognition")||"Thank you for being part of our reader community!";
  const target=findText(i.guild,["🏆・reader-spotlight","🎊・community-events","💬・general-chat"])||i.channel;
  await target.send({content:"🌟 A big shout-out to <@"+member.id+">",embeds:[card("⭐ VIP Reader Spotlight",recognition+"\n\nWe appreciate your support of Brandon Books & Stories. Keep shining in the Reading Room!")],allowedMentions:{users:[member.id]}});
  return i.reply({content:"✅ VIP Reader Spotlight posted in <#"+target.id+">.",flags:MessageFlags.Ephemeral});
 }
 return false;
}
module.exports={commands,handleReaderCommunity};
