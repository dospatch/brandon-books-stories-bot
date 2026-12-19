const { AttachmentBuilder, ChannelType, MessageFlags } = require("discord.js");

function isManagement(i) {
  if (Boolean(process.env.OWNER_ID && i.user.id === process.env.OWNER_ID) || Boolean(i.guild && i.guild.ownerId === i.user.id) || i.memberPermissions?.has("Administrator")) return true;
  return Boolean(i.member?.roles?.cache?.some(r => ["👑 Owner", "📋 Management", "🛠️ Administrator"].includes(r.name)));
}
function normalize(value) {
  return String(value || "").normalize("NFKC").toLowerCase().replace(/[\\s_・•·|]+/g, "").replace(/[^\\p{L}\\p{N}-]/gu, "");
}
function buildInventory(guild) {
  const channels = [...guild.channels.cache.values()];
  const roles = [...guild.roles.cache.values()].filter(r => r.id !== guild.id).sort((a,b) => b.position-a.position);
  const categories = channels.filter(c => c.type === ChannelType.GuildCategory).sort((a,b) => a.position-b.position);
  const lines = [
    "BRANDON BOOKS & STORIES — FULL SERVER INVENTORY",
    "Server: " + guild.name,
    "Server ID: " + guild.id,
    "Generated: " + new Date().toISOString(),
    "Members: " + guild.memberCount,
    "Categories: " + categories.length,
    "Channels: " + channels.filter(c => c.type !== ChannelType.GuildCategory).length,
    "Roles: " + roles.length,
    "",
    "=== CATEGORY AND CHANNEL LIST ==="
  ];
  for (const category of categories) {
    lines.push("", "[" + category.name + "] (ID: " + category.id + ")");
    const children = channels.filter(c => c.parentId === category.id && c.type !== ChannelType.GuildCategory).sort((a,b)=>a.position-b.position);
    if (!children.length) lines.push("  (no channels)");
    for (const c of children) {
      const kind = c.type === ChannelType.GuildText ? "TEXT" : c.type === ChannelType.GuildVoice ? "VOICE" : c.type === ChannelType.GuildAnnouncement ? "ANNOUNCEMENT" : c.type === ChannelType.GuildForum ? "FORUM" : c.type === ChannelType.GuildStageVoice ? "STAGE" : "TYPE " + c.type;
      lines.push("  • " + c.name + " | " + kind + " | ID: " + c.id + " | position: " + c.position);
    }
  }
  const loose = channels.filter(c=>c.type!==ChannelType.GuildCategory&&!c.parentId).sort((a,b)=>a.position-b.position);
  lines.push("", "[UNCATEGORIZED CHANNELS]");
  if (!loose.length) lines.push("  (none)");
  for (const c of loose) lines.push("  • " + c.name + " | type: " + c.type + " | ID: " + c.id);
  lines.push("", "=== ROLE LIST (HIGHEST TO LOWEST) ===");
  for (const r of roles) lines.push("• " + r.name + " | ID: " + r.id + " | position: " + r.position + (r.managed ? " | managed" : ""));
  const groups = new Map();
  for (const c of channels.filter(c=>c.type!==ChannelType.GuildCategory)) {
    const k=normalize(c.name); if(!groups.has(k)) groups.set(k,[]); groups.get(k).push(c);
  }
  const duplicates=[...groups.values()].filter(g=>g.length>1);
  lines.push("", "=== POSSIBLE DUPLICATE CHANNEL NAMES ===");
  if(!duplicates.length) lines.push("No exact/normalized duplicate channel names detected.");
  for(const g of duplicates) lines.push("• "+g.map(c=>c.name+" (ID: "+c.id+", category: "+(c.parent?.name||"none")+")").join(" <-> "));
  const roleGroups=new Map();
  for(const r of roles){const k=normalize(r.name);if(!roleGroups.has(k))roleGroups.set(k,[]);roleGroups.get(k).push(r);}
  const duplicateRoles=[...roleGroups.values()].filter(g=>g.length>1);
  lines.push("", "=== POSSIBLE DUPLICATE ROLE NAMES ===");
  if(!duplicateRoles.length) lines.push("No exact/normalized duplicate role names detected.");
  for(const g of duplicateRoles) lines.push("• "+g.map(r=>r.name+" (ID: "+r.id+")").join(" <-> "));
  lines.push("", "NOTE: This report is read-only. It does not delete, move, rename, or change permissions.");
  return {content:lines.join("\n"),categoryCount:categories.length,channelCount:channels.filter(c=>c.type!==ChannelType.GuildCategory).length,roleCount:roles.length,possibleChannelDuplicates:duplicates.length,possibleRoleDuplicates:duplicateRoles.length};
}
async function handleServerListCommand(i) {
  if(!i.isChatInputCommand()||i.commandName!=="server-list") return false;
  if(!isManagement(i)){await i.reply({content:"🔒 Management or Administrator access required.",flags:MessageFlags.Ephemeral});return true;}
  if(!i.guild){await i.reply({content:"Use this command inside your Discord server.",flags:MessageFlags.Ephemeral});return true;}
  await i.deferReply();
  await i.guild.channels.fetch();
  await i.guild.roles.fetch();
  const report=buildInventory(i.guild);
  const file=new AttachmentBuilder(Buffer.from(report.content,"utf8"),{name:"brandon-books-stories-server-list.txt"});
  await i.editReply({
    content:"📋 **Full server inventory generated.**\nCategories: **"+report.categoryCount+"** · Channels: **"+report.channelCount+"** · Roles: **"+report.roleCount+"**\nPossible duplicate channel-name groups: **"+report.possibleChannelDuplicates+"** · Possible duplicate role-name groups: **"+report.possibleRoleDuplicates+"**\n\nThis report is read-only. Nothing was changed or deleted.",
    files:[file],allowedMentions:{parse:[]}
  });
  return true;
}
module.exports={handleServerListCommand};
