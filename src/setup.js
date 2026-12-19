const {ActionRowBuilder,ButtonBuilder,ButtonStyle,StringSelectMenuBuilder,EmbedBuilder,ChannelType,PermissionFlagsBits,MessageFlags}=require("discord.js");
const {upsertStaffDashboard,logServerEvent,logStaffEvent}=require("./staff");
const STAFF=["👑 Owner","📋 Management","🛠️ Administrator","🛡️ Moderator","✍️ Author Team"];
const ROLES=[
{name:"👑 Owner",color:0xF1C40F},{name:"📋 Management",color:0xD4AF37,permissions:[PermissionFlagsBits.ManageChannels,PermissionFlagsBits.ManageRoles,PermissionFlagsBits.ManageMessages,PermissionFlagsBits.ModerateMembers,PermissionFlagsBits.ViewAuditLog]},{name:"🛠️ Administrator",color:0xE74C3C,permissions:[PermissionFlagsBits.ManageChannels,PermissionFlagsBits.ManageRoles,PermissionFlagsBits.ManageMessages,PermissionFlagsBits.ModerateMembers,PermissionFlagsBits.ViewAuditLog]},
{name:"🛡️ Moderator",color:0x3498DB,permissions:[PermissionFlagsBits.ManageMessages,PermissionFlagsBits.ModerateMembers,PermissionFlagsBits.ViewAuditLog]},
{name:"✍️ Author Team",color:0x9B59B6},{name:"💎 VIP Reader",color:0xE5B84B},{name:"📚 Book Lover",color:0x2ECC71},{name:"🆕 New Releases",color:0x3498DB},{name:"✍️ Behind the Pages",color:0x9B59B6},{name:"🎉 Events",color:0xE67E22},{name:"🎨 Creative Projects",color:0x1ABC9C},{name:"🛍️ Customer",color:0xE67E22},{name:"👤 Member",color:0x95A5A6},{name:"🤖 Bots",color:0x5865F2}];
const BOOKS=[
"Foundations","Part 2 — Continuing the Journey","The Journey Continues","The Memories We Carry Forward",
"The Journey Continues","The Pages Still Waiting","The Legacy of Her Love — The Memories, Lessons, and Love That Never Fade",
"The Next Good Step — Keep Going… God’s Plan is Worth It"];
const CATEGORIES=[
{name:"📌 START HERE",channels:[["👋・welcome","Welcome and start here."],["📜・server-rules","Community rules and safety."],["📢・announcements","Official announcements."],["🎭・choose-your-roles","Use /readerroles to select reader interests."],["❓・help-and-information","Community help and information."]]},
{name:"📚 EIGHT-BOOK READING CLUB",channels:[["📚・book-library","Official eight-book reading list."],["💬・book-discussions","General book discussions."],["⭐・reader-reviews","Reader reviews."],["🗓️・reading-challenges","Reading goals and challenges."],...BOOKS.map((b,n)=>["📖・book-"+(n+1)+"-discussion","Book "+(n+1)+": "+b])]},
{name:"✍️ AUTHOR’S CORNER",channels:[["✍️・author-updates","Writing progress and author updates."],["📝・writing-room","Writing and storytelling."],["💡・story-suggestions","Ideas for future projects."],["🎤・author-qa","Questions for the author."]]},
{name:"💬 COMMUNITY",channels:[["💭・general-chat","Community conversation."],["❤️・introductions","Introduce yourself."],["🎉・community-events","Community events."],["📸・community-media","Community media."],["💡・suggestions","Suggestions and feedback."]]},
{name:"🛍️ BRANDON BOOKS & STORIES SHOP",channels:[["🛍️・shop-announcements","Shop news and book availability."],["📦・customer-support","Purchase and order help."],["💳・purchasing-help","Where to purchase official books."],["🎁・special-offers","Promotions and special offers."],["🛒・where-to-buy","Official purchase links."]]},
{name:"🎫 SUPPORT CENTER",channels:[["🎫・open-a-ticket","Open a private support ticket below."],["📚・support-faq","Frequently asked questions."]]},
{name:"🎊 EVENTS & GIVEAWAYS",channels:[["🎊・events-and-giveaways","Reader events and giveaways."],["🏆・reader-spotlight","Celebrate community readers."]]},
{name:"🤖 BOT CENTER",channels:[["🤖・bot-commands","Bot commands and help."],["📊・bot-status","Bot status."],["📋・bot-updates","Bot and website updates."],["📱・social-media","Social and website updates."],["📸・instagram","Instagram updates."],["📘・facebook","Facebook updates."],["▶️・youtube","YouTube updates."],["⭐・amazon-reviews","Amazon review alerts."],["🎵・music-projects","Music and creative projects."]]},
{name:"🔒 STAFF HEADQUARTERS",private:true,channels:[["🔒・staff-chat","Private staff coordination."],["📢・staff-announcements","Staff notices."],["📋・applications","Community applications."],["🛡️・moderation-logs","Moderation records."],["🔐・ticket-transcripts-private","Closed ticket records."]]},
{name:"📊 SERVER LOGS",private:true,channels:[["🔐・staff-activity-log","Private staff and community logs."],["🔐・server-activity-log","Private server and system events."]]}];
const isManagement=i=>Boolean(i.guild&&(i.guild.ownerId===i.user.id||(process.env.OWNER_ID&&process.env.OWNER_ID===i.user.id)))||Boolean(i.memberPermissions?.has("Administrator"))||Boolean(i.member?.roles?.cache?.some(r=>["👑 Owner","📋 Management","🛠️ Administrator"].includes(r.name)));
const staff=i=>isManagement(i)||Boolean(i.member?.roles?.cache?.some(r=>["🛡️ Moderator","✍️ Author Team"].includes(r.name)));
const role=(g,n)=>g.roles.cache.find(r=>r.name===n);
const channel=(g,n)=>g.channels.cache.find(c=>c.type===ChannelType.GuildText&&c.name===n);
const embed=(title,description,color=0xD4A84B)=>new EmbedBuilder().setColor(color).setTitle(title).setDescription(description).setFooter({text:"Brandon Books & Stories • 📖 Real Stories • Bigger Purpose"}).setTimestamp();
async function ensurePanel(g,name,marker,title,description,components=[]){const c=channel(g,name);if(!c)return;const messages=await c.messages.fetch({limit:50}).catch(()=>null);if(!messages)return;const existing=messages.find(m=>m.author.id===g.client.user.id&&m.embeds.some(e=>e.footer?.text===marker));const e=embed(title,description);e.setFooter({text:marker});if(existing){await existing.edit({embeds:[e],components});return;}await c.send({embeds:[e],components});}
function describeDiscordError(e){
 const code=e?.code||e?.rawError?.code||"unknown";
 const status=e?.status||e?.httpStatus||e?.rawError?.status||"unknown";
 const message=e?.rawError?.message||e?.message||"Unknown Discord error";
 return "Discord API code "+code+" (HTTP "+status+"): "+message;
}
async function setup(g){
 const r={rolesCreated:0,rolesSkipped:0,categoriesCreated:0,categoriesSkipped:0,channelsCreated:0,channelsSkipped:0,errors:[],warnings:[]};
 // Always refresh before checking for existing objects. Cached collections can be
 // incomplete after startup, which previously caused duplicate categories.
 await Promise.all([g.roles.fetch(),g.channels.fetch()]);
 const me=g.members.me||await g.members.fetchMe();
 await me.fetch();
 if(!me.permissions.has(PermissionFlagsBits.ManageRoles)||!me.permissions.has(PermissionFlagsBits.ManageChannels))throw new Error("NestMate needs Manage Roles and Manage Channels permissions.");
 for(const spec of ROLES){
  try{
   if(role(g,spec.name)){r.rolesSkipped++;continue;}
   // Discord does not let a bot grant permissions it does not itself possess.
   // Create each staff role with the safe subset the bot can grant, rather than
   // failing the entire role creation with a generic Missing Permissions error.
   const requested=spec.permissions||[];
   const grantable=requested.filter(permission=>me.permissions.has(permission));
   const withheld=requested.filter(permission=>!me.permissions.has(permission));
   if(withheld.length)r.warnings.push("Role "+spec.name+" created with limited permissions; bot cannot grant "+withheld.map(String).join(", ")+".");
   await g.roles.create({name:spec.name,color:spec.color,permissions:grantable,reason:"Brandon Books & Stories setup"});
   r.rolesCreated++;
  }catch(e){r.errors.push("Role "+spec.name+": "+describeDiscordError(e));}
 }
 for(const spec of CATEGORIES){
  let parent=g.channels.cache.find(c=>c.type===ChannelType.GuildCategory&&c.name===spec.name);
  try{if(parent)r.categoriesSkipped++;else{const ow=[];if(spec.private){ow.push({id:g.roles.everyone.id,deny:[PermissionFlagsBits.ViewChannel]});for(const n of STAFF){const x=role(g,n);if(x)ow.push({id:x.id,allow:[PermissionFlagsBits.ViewChannel,PermissionFlagsBits.SendMessages,PermissionFlagsBits.ReadMessageHistory]});}ow.push({id:g.client.user.id,allow:[PermissionFlagsBits.ViewChannel,PermissionFlagsBits.SendMessages,PermissionFlagsBits.ReadMessageHistory,PermissionFlagsBits.ManageChannels]});}parent=await g.channels.create({name:spec.name,type:ChannelType.GuildCategory,permissionOverwrites:ow,reason:"Brandon Books & Stories setup"});r.categoriesCreated++;}}catch(e){r.errors.push("Category "+spec.name+": "+e.message);continue;}
  for(const [name,topic] of spec.channels){try{if(channel(g,name)){r.channelsSkipped++;continue;}await g.channels.create({name,type:ChannelType.GuildText,parent:parent.id,topic:topic.slice(0,1024),reason:"Brandon Books & Stories setup"});r.channelsCreated++;}catch(e){r.errors.push("Channel "+name+": "+e.message);}}
 }
 try{const result=await publishWelcomeGuide(g);if(!result.ok)r.errors.push("Welcome panel: "+result.reason);}catch(e){r.errors.push("Welcome panel: "+e.message);}
 try{await ensurePanel(g,"📜・server-rules","BBS:AUTO:RULES","📜 Community Rules","1. Treat every member with respect.\n2. No harassment, hate, threats, or personal attacks.\n3. Keep posts appropriate for a general reading community.\n4. No spam, scams, or unsolicited advertising.\n5. Respect authors and copyright; do not share pirated copies.\n6. Never post passwords, payment details, or private personal information.\n7. Follow staff instructions and use support tickets for private help.\n\nBy participating, you agree to follow these community guidelines.");}catch(e){r.errors.push("Rules panel: "+e.message);}
 try{await ensurePanel(g,"📚・book-library","BBS:AUTO:BOOK-CATALOG","📚 My Life Story With Grandma — Book Library",BOOKS.map((b,n)=>"**Book "+(n+1)+":** "+b).join("\n")+"\n\nVisit "+(process.env.WEBSITE_URL||"https://brandon-books-stories-bot-website.vercel.app/")+" for official book information and purchase links.");}catch(e){r.errors.push("Book catalog: "+e.message);}
 try{const rolesRow=new ActionRowBuilder().addComponents(new StringSelectMenuBuilder().setCustomId("bbs-reader-roles").setPlaceholder("Choose up to five reader interests").setMinValues(0).setMaxValues(5).addOptions({label:"Book Lover",value:"book-lover",description:"I enjoy books and reader discussions.",emoji:"📚"},{label:"New Releases",value:"new-releases",description:"Notify me about new book releases.",emoji:"🆕"},{label:"Behind the Pages",value:"behind-pages",description:"I want writing and publishing updates.",emoji:"✍️"},{label:"Events",value:"events",description:"I am interested in reader events and giveaways.",emoji:"🎉"},{label:"Creative Projects",value:"creative-projects",description:"I want updates about creative projects.",emoji:"🎨"}));await ensurePanel(g,"🎭・choose-your-roles","BBS:AUTO:ROLE-GUIDE","🎭 Choose Your Reader Interests","Choose up to five interests below. You can update them any time with `/readerroles`. **VIP Reader** and **Customer** are assigned by staff when appropriate.",[rolesRow]);}catch(e){r.errors.push("Reader role guide: "+e.message);}
 try{const c=channel(g,"🎫・open-a-ticket");if(c){const m=await c.messages.fetch({limit:50}).catch(()=>null);if(!m?.some(x=>x.author.id===g.client.user.id&&x.embeds.some(e=>e.footer?.text==="BBS:AUTO:TICKET"))){const e=embed("🎫 Need a hand?","Select **Open a Support Ticket** to speak privately with the support team. Never share passwords or full payment details.");e.setFooter({text:"BBS:AUTO:TICKET"});await c.send({embeds:[e],components:[new ActionRowBuilder().addComponents(new StringSelectMenuBuilder().setCustomId("bbs-ticket:category").setPlaceholder("Choose what you need help with").setMinValues(1).setMaxValues(1).addOptions({label:"General Question",value:"general",description:"Ask a general question.",emoji:"💬"},{label:"Book or Purchase Help",value:"books",description:"Questions about books or buying.",emoji:"📚"},{label:"Account or Role Help",value:"account",description:"Help with access or server roles.",emoji:"👤"},{label:"Report a Problem",value:"report",description:"Privately report an issue to staff.",emoji:"🚩"},{label:"Other Support",value:"other",description:"Something else? We can help.",emoji:"🛟"}))]});}}}catch(e){r.errors.push("Ticket panel: "+e.message);}
 try{await upsertStaffDashboard(g);}catch(e){r.errors.push("Staff dashboard: "+e.message);}
 try{await logServerEvent(g,"✅ Complete Server Setup","NestMate completed the Brandon Books & Stories setup pass.",0x57F287);}catch(e){r.errors.push("Server log: "+e.message);}
 return r;
}
function format(r){return "**Roles:** "+r.rolesCreated+" created · "+r.rolesSkipped+" existing\n**Categories:** "+r.categoriesCreated+" created · "+r.categoriesSkipped+" existing\n**Channels:** "+r.channelsCreated+" created · "+r.channelsSkipped+" preserved\n**Errors:** "+r.errors.length+(r.errors.length?"\n"+r.errors.slice(0,8).map(x=>"• "+x).join("\n"):"")+"\n**Warnings:** "+(r.warnings?.length||0)+(r.warnings?.length?"\n"+r.warnings.slice(0,5).map(x=>"• "+x).join("\n"):"");}
async function handleSetupCommand(i){
 if(!i.isChatInputCommand()||!["setup","setup-author-server"].includes(i.commandName))return false;
 if(!isManagement(i)){await i.reply({content:"🔒 Management or Administrator access required to run setup.",flags:MessageFlags.Ephemeral});return true;}
 const total=CATEGORIES.reduce((n,c)=>n+c.channels.length,0);
 const e=embed("📚 Brandon Books & Stories — Setup Preview","NestMate will check/create **"+ROLES.length+" roles**, **"+CATEGORIES.length+" categories**, and **"+total+" channels**, including eight book discussion rooms, onboarding, a ticket panel, staff areas, and logs.\n\nExisting channels will not be deleted or moved. Existing permissions and customizations will not be overwritten. Missing items only will be created.\n\nSelect **Confirm Full Setup** to continue.");
 const row=new ActionRowBuilder().addComponents(new ButtonBuilder().setCustomId("bbs-setup:confirm").setLabel("Confirm Full Setup").setEmoji("✅").setStyle(ButtonStyle.Success),new ButtonBuilder().setCustomId("bbs-setup:cancel").setLabel("Cancel").setStyle(ButtonStyle.Secondary));
 await i.reply({embeds:[e],components:[row],flags:MessageFlags.Ephemeral});return true;
}
async function handleSetupInteraction(i){
 if(i.isButton()&&i.customId.startsWith("bbs-setup:")){
  if(!isManagement(i)){await i.reply({content:"🔒 Management or Administrator access required to confirm setup.",flags:MessageFlags.Ephemeral});return true;}
  if(i.customId.endsWith("cancel")){await i.update({content:"Setup cancelled. No changes were made.",embeds:[],components:[]});return true;}
  await i.deferUpdate();try{const r=await setup(i.guild);await i.editReply({content:format(r),embeds:[embed(r.errors.length?"⚠️ Setup Finished — Review Needed":"✅ Brandon Books & Stories Setup Complete","Existing server content was preserved.",r.errors.length?0xF1C40F:0x57F287)],components:[]});}catch(e){await i.editReply({content:"❌ Setup failed: "+e.message,embeds:[],components:[]});}return true;
 }
 if((i.isButton()&&i.customId==="bbs-ticket:open")||(i.isStringSelectMenu()&&i.customId==="bbs-ticket:category")){
  const categories={general:"General Question",books:"Book or Purchase Help",account:"Account or Role Help",report:"Report a Problem",other:"Other Support"};
  const category=i.isStringSelectMenu()?categories[i.values[0]]||"Other Support":"General Support";
  await i.deferReply({flags:MessageFlags.Ephemeral});
  await i.guild.channels.fetch();
  const existing=i.guild.channels.cache.find(c=>c.type===ChannelType.GuildText&&c.topic==="bbs-ticket:"+i.user.id);
  if(existing){await i.editReply("You already have an open ticket: <#"+existing.id+">.");return true;}
  const parent=i.guild.channels.cache.find(c=>c.type===ChannelType.GuildCategory&&c.name==="🎫 SUPPORT CENTER");
  if(!parent){await i.editReply("Support is not configured. Please contact the server owner.");return true;}
  const me=i.guild.members.me||await i.guild.members.fetchMe();
  const ow=[{id:i.guild.roles.everyone.id,deny:[PermissionFlagsBits.ViewChannel]},{id:i.user.id,allow:[PermissionFlagsBits.ViewChannel,PermissionFlagsBits.SendMessages,PermissionFlagsBits.ReadMessageHistory,PermissionFlagsBits.AttachFiles]},{id:i.client.user.id,allow:[PermissionFlagsBits.ViewChannel,PermissionFlagsBits.SendMessages,PermissionFlagsBits.ReadMessageHistory,PermissionFlagsBits.ManageChannels]}];
  for(const n of STAFF){const x=role(i.guild,n);if(x&&x.position<me.roles.highest.position)ow.push({id:x.id,allow:[PermissionFlagsBits.ViewChannel,PermissionFlagsBits.SendMessages,PermissionFlagsBits.ReadMessageHistory]});}
  const safe=i.user.username.toLowerCase().replace(/[^a-z0-9-]/g,"-").slice(0,28)||"reader";
  const c=await i.guild.channels.create({name:"ticket-"+safe,type:ChannelType.GuildText,parent:parent.id,topic:"bbs-ticket:"+i.user.id,permissionOverwrites:ow,reason:"Private support ticket: "+category});
  await c.send({embeds:[embed("🎫 "+category,"Hello <@"+i.user.id+">! Please describe how we can help. A staff member will respond here. Never share passwords or full payment details.")],components:[new ActionRowBuilder().addComponents(new ButtonBuilder().setCustomId("bbs-ticket:close").setLabel("Close Ticket").setStyle(ButtonStyle.Danger))],allowedMentions:{users:[i.user.id]}});
  await logStaffEvent(i.guild,"🎫 Support Ticket Opened","<@"+i.user.id+"> opened <#"+c.id+"> for **"+category+"**.");
  await i.editReply("✅ Your private "+category.toLowerCase()+" ticket is ready: <#"+c.id+">.");
  return true;
 }
 if(i.isButton()&&i.customId==="bbs-ticket:close"){
  const opener=(i.channel?.topic||"").startsWith("bbs-ticket:")?(i.channel.topic||"").slice(11):"";
  if(!opener||(i.user.id!==opener&&!staff(i))){await i.reply({content:"Only the ticket opener or authorized staff can close this ticket.",flags:MessageFlags.Ephemeral});return true;}
  await i.reply({content:"🔒 Ticket closing in five seconds. I am saving a transcript for the support team."});const archive=channel(i.guild,"🔐・ticket-transcripts-private");if(!archive){await i.followUp({content:"⚠️ The private transcript archive is missing. This ticket will remain open so the conversation is not lost.",flags:MessageFlags.Ephemeral});return true;}const messages=await i.channel.messages.fetch({limit:100}).catch(()=>null);const transcript=messages?[...messages.values()].sort((a,b)=>a.createdTimestamp-b.createdTimestamp).map(m=>"["+new Date(m.createdTimestamp).toISOString()+"] "+m.author.tag+": "+(m.content||"[embed/attachment]")).join("\n"):"Transcript could not be retrieved.";await archive.send({embeds:[embed("🎫 Closed Support Ticket","**Opened by:** <@"+opener+">\n**Closed by:** <@"+i.user.id+">\n**Channel:** "+i.channel.name)],files:[{attachment:Buffer.from(transcript,"utf8"),name:"ticket-"+opener+".txt"}],allowedMentions:{parse:[]}});await logStaffEvent(i.guild,"🎫 Support Ticket Closed","Channel "+i.channel.name+" closed by <@"+i.user.id+">.");setTimeout(()=>i.channel.delete("Ticket closed").catch(()=>{}),5000);return true;
 }
 if(i.isStringSelectMenu()&&i.customId==="bbs-reader-roles"){
  const choices=[["book-lover","📚 Book Lover",0x2ECC71],["new-releases","🆕 New Releases",0x3498DB],["behind-pages","✍️ Behind the Pages",0x9B59B6],["events","🎉 Events",0xE67E22],["creative-projects","🎨 Creative Projects",0x1ABC9C]];
  const me=i.guild.members.me||await i.guild.members.fetchMe();
  if(!me.permissions.has(PermissionFlagsBits.ManageRoles)){await i.reply({content:"The bot needs Manage Roles to update reader interests. Please contact staff.",flags:MessageFlags.Ephemeral});return true;}
  const member=await i.guild.members.fetch(i.user.id);
  for(const [value,name,color] of choices){
   let r=role(i.guild,name);
   if(!r)r=await i.guild.roles.create({name,color,reason:"Reader interest opt-in role"});
   if(i.values.includes(value)){if(!member.roles.cache.has(r.id))await member.roles.add(r);}
   else if(member.roles.cache.has(r.id))await member.roles.remove(r);
  }
  await i.reply({content:"📚 Your reader interests have been updated. You can change them any time with /readerroles.",flags:MessageFlags.Ephemeral});return true;
 }
 return false;
}
async function handleReaderRolesCommand(i){
 if(!i.isChatInputCommand()||i.commandName!=="readerroles")return false;
 const row=new ActionRowBuilder().addComponents(new StringSelectMenuBuilder().setCustomId("bbs-reader-roles").setPlaceholder("Choose up to five reader interests").setMinValues(0).setMaxValues(5).addOptions({label:"Book Lover",value:"book-lover",description:"I enjoy books and reader discussions.",emoji:"📚"},{label:"New Releases",value:"new-releases",description:"Notify me about new book releases.",emoji:"🆕"},{label:"Behind the Pages",value:"behind-pages",description:"I want writing and publishing updates.",emoji:"✍️"},{label:"Events",value:"events",description:"I am interested in reader events and giveaways.",emoji:"🎉"},{label:"Creative Projects",value:"creative-projects",description:"I want updates about creative projects.",emoji:"🎨"}));
 await i.reply({content:"Choose your reader interest. VIP Reader and Customer roles are assigned by staff when appropriate.",components:[row],flags:MessageFlags.Ephemeral});return true;
}
async function handleVipGrantCommand(i){
 if(!i.isChatInputCommand()||i.commandName!=="vipgrant")return false;if(!staff(i)){await i.reply({content:"🔒 Authorized staff only.",flags:MessageFlags.Ephemeral});return true;}
 const user=i.options.getUser("member",true),r=role(i.guild,"💎 VIP Reader");if(!r){await i.reply({content:"VIP Reader role missing. Run /setup first.",flags:MessageFlags.Ephemeral});return true;}
 const m=await i.guild.members.fetch(user.id).catch(()=>null);if(!m){await i.reply({content:"That member is not in this server.",flags:MessageFlags.Ephemeral});return true;}
 await m.roles.add(r,"VIP Reader program award");await logStaffEvent(i.guild,"💎 VIP Reader Awarded","<@"+user.id+"> recognized by <@"+i.user.id+">.");await i.reply({content:"💎 VIP Reader status granted to <@"+user.id+">.",flags:MessageFlags.Ephemeral});return true;
}
async function publishWelcomeGuide(g){
 await g.channels.fetch();
 const c=channel(g,"👋・welcome")||g.channels.cache.find(x=>x.type===ChannelType.GuildText&&/welcome/i.test(x.name));
 if(!c)return {ok:false,reason:"Welcome channel not found."};
 const marker="BBS:AUTO:WELCOME:GUIDE";
 const messages=await c.messages.fetch({limit:50}).catch(()=>null);
 if(!messages)return {ok:false,reason:"Could not inspect welcome channel; skipped to avoid duplicate posts."};
 const existing=messages.find(m=>m.author?.id===g.client.user.id&&m.embeds?.some(e=>e.footer?.text===marker));
 const rules=channel(g,"📜・rules"),library=channel(g,"📚・book-library"),intros=channel(g,"❤️・introductions"),support=channel(g,"🎫・open-a-ticket");
 const lines=["Welcome to **Brandon Books & Stories** — a community built around books, family memories, creativity, and meaningful conversations.","","**Start here**","1. Read "+(rules?"<#"+rules.id+">":"#rules")+" and help keep the community respectful.","2. Visit "+(library?"<#"+library.id+">":"#book-library")+" to explore the *My Life Story With Grandma* collection.","3. Run **/readerroles** to choose the updates and reader interests you want.","4. Say hello in "+(intros?"<#"+intros.id+">":"#introductions")+".","5. Need assistance? Open a private ticket in "+(support?"<#"+support.id+">":"#open-a-ticket")+".","","Please respect other readers, avoid spam, and never share passwords or private payment information.","","**Real Stories. Bigger Purpose.**"];
 const e=embed("👋 Welcome to Brandon Books & Stories",lines.join("\n"));
 e.setFooter({text:marker});
 if(existing)await existing.edit({embeds:[e]});else await c.send({embeds:[e]});
 const roleRow=new ActionRowBuilder().addComponents(new StringSelectMenuBuilder().setCustomId("bbs-reader-roles").setPlaceholder("Choose up to five reader interests").setMinValues(0).setMaxValues(5).addOptions({label:"Book Lover",value:"book-lover",description:"I enjoy books and reader discussions.",emoji:"📚"},{label:"New Releases",value:"new-releases",description:"Notify me about new book releases.",emoji:"🆕"},{label:"Behind the Pages",value:"behind-pages",description:"I want writing and publishing updates.",emoji:"✍️"},{label:"Events",value:"events",description:"I am interested in reader events and giveaways.",emoji:"🎉"},{label:"Creative Projects",value:"creative-projects",description:"I want updates about creative projects.",emoji:"🎨"}));
 await ensurePanel(g,"🎭・choose-your-roles","BBS:AUTO:ROLE-GUIDE","🎭 Choose Your Reader Interests","Choose up to five interests below. You can update them any time with `/readerroles`. **VIP Reader** and **Customer** are assigned by staff when appropriate.",[roleRow]);
 const ticketRow=new ActionRowBuilder().addComponents(new StringSelectMenuBuilder().setCustomId("bbs-ticket:category").setPlaceholder("Choose what you need help with").setMinValues(1).setMaxValues(1).addOptions({label:"General Question",value:"general",description:"Ask a general question.",emoji:"💬"},{label:"Book or Purchase Help",value:"books",description:"Questions about books or buying.",emoji:"📚"},{label:"Account or Role Help",value:"account",description:"Help with access or server roles.",emoji:"👤"},{label:"Report a Problem",value:"report",description:"Privately report an issue to staff.",emoji:"🚩"},{label:"Other Support",value:"other",description:"Something else? We can help.",emoji:"🛟"}));
 await ensurePanel(g,"🎫・open-a-ticket","BBS:AUTO:TICKET","🎫 Need a hand?","Select **Open a Support Ticket** to speak privately with the support team. Never share passwords or full payment details.",[ticketRow]);
 return {ok:true,updated:!!existing,readerRolesPanel:true,supportPanel:true};
}
async function onMemberJoin(m){
 const roleName=m.user.bot?"🤖 Bots":"👤 Member";
 const r=role(m.guild,roleName);
 if(r)await m.roles.add(r,"Automatic Brandon Books & Stories onboarding").catch(e=>console.warn("Automatic role:",e.message));
 if(m.user.bot)return;
 const c=channel(m.guild,"👋・welcome");
 if(!c)return;
 const rules=channel(m.guild,"📜・rules");
 const library=channel(m.guild,"📚・book-library");
 const intros=channel(m.guild,"❤️・introductions");
 const support=channel(m.guild,"🎫・open-a-ticket");
 const description="👋 **Welcome <@"+m.id+"> to Brandon Books & Stories!**\n\nWelcome to **Brandon Books & Stories** — a community built around books, family memories, creativity, and meaningful conversations.\n\n**📌 START HERE**\n1. Read "+(rules?"<#"+rules.id+">":"the rules")+" and help keep the community respectful.\n2. Visit "+(library?"<#"+library.id+">":"the book library")+" to explore the *My Life Story With Grandma* collection.\n3. Run **/readerroles** to choose the updates and reader interests you want.\n4. Say hello in "+(intros?"<#"+intros.id+">":"introductions")+".\n5. Need assistance? Open a private ticket in "+(support?"<#"+support.id+">":"the support center")+".\n\n**❤️ COMMUNITY REMINDERS**\nPlease respect other readers, avoid spam, and never share passwords or private payment information.\n\nWe are glad you are here. Enjoy the books, meet fellow readers, and become part of the community!\n\n**Real Stories. Bigger Purpose.**";
 await c.send({embeds:[embed("👋 Welcome, "+m.user.username+"!",description)],allowedMentions:{users:[m.id]}}).catch(e=>console.warn("Welcome message:",e.message));
}
module.exports={handleSetupCommand,handleSetupInteraction,handleReaderRolesCommand,handleVipGrantCommand,onMemberJoin,publishWelcomeGuide,BOOKS,runSetup:setup};
