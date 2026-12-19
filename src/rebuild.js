const {
  ChannelType, PermissionFlagsBits, MessageFlags, EmbedBuilder,
  ActionRowBuilder, ButtonBuilder, ButtonStyle, ModalBuilder,
  TextInputBuilder, TextInputStyle
} = require("discord.js");

const PHRASE = "DELETE AND REBUILD";
const BOOKS = [
  "Foundations",
  "Part 2 — Continuing the Journey",
  "The Journey Continues",
  "The Memories We Carry Forward",
  "The Journey Continues",
  "The Pages Still Waiting",
  "The Legacy of Her Love — The Memories, Lessons, and Love That Never Fade",
  "The Next Good Step — Keep Going… God’s Plan is Worth It"
];
const ROLE_SPECS = [
  { name: "👑 Owner", color: 0xF1C40F, permissions: [PermissionFlagsBits.Administrator] },
  { name: "🛠️ Administrator", color: 0xE74C3C, permissions: [PermissionFlagsBits.ManageGuild, PermissionFlagsBits.ManageChannels, PermissionFlagsBits.ManageRoles, PermissionFlagsBits.ViewAuditLog] },
  { name: "🛡️ Moderator", color: 0x3498DB, permissions: [PermissionFlagsBits.ModerateMembers, PermissionFlagsBits.ManageMessages, PermissionFlagsBits.KickMembers] },
  { name: "✍️ Author Team", color: 0x9B59B6, permissions: [] },
  { name: "📚 Book Reviewer", color: 0x2ECC71, permissions: [] },
  { name: "📖 Reader", color: 0x95A5A6, permissions: [] },
  { name: "💎 VIP Reader", color: 0x8E44AD, permissions: [] },
  { name: "📚 Book Lover", color: 0x27AE60, permissions: [] },
  { name: "⭐ VIP Customer", color: 0xF39C12, permissions: [] },
  { name: "🛍️ Customer", color: 0xD35400, permissions: [] },
  { name: "👤 Member", color: 0x7F8C8D, permissions: [] },
  { name: "🤖 Bots", color: 0x34495E, permissions: [] }
];
const STAFF = ["👑 Owner", "🛠️ Administrator", "🛡️ Moderator", "✍️ Author Team"];
const CATEGORIES = [
  { name: "[📌 START HERE]", channels: [
    ["👋・welcome", "Welcome and introductions."],
    ["📜・rules", "Community rules and expectations."],
    ["📢・announcements", "Official Brandon Books & Stories announcements."],
    ["📰・latest-updates", "Website, book, and Discord updates."],
    ["🎭・choose-your-roles", "Reader interests and role selection."],
    ["❓・help-and-information", "How to use this community."]
  ]},
  { name: "[📚 BOOKS]", channels: [
    ["📚・book-library", "Official eight-book catalog."],
    ["📖・book-1-foundations", "Book 1: Foundations."],
    ["📖・book-2-part-2", "Book 2: Part 2 — Continuing the Journey."],
    ["📖・book-3", "Book 3: The Journey Continues."],
    ["📖・book-4", "Book 4: The Memories We Carry Forward."],
    ["📖・book-5", "Book 5: The Journey Continues."],
    ["📖・book-6", "Book 6: The Pages Still Waiting."],
    ["📖・book-7", "Book 7: The Legacy of Her Love."],
    ["📖・book-8", "Book 8: The Next Good Step."]
  ]},
  { name: "[📖 BOOKS & STORIES]", channels: [
    ["🛒・where-to-buy", "Official book purchase information."],
    ["⭐・reader-reviews", "Reader reviews and recommendations."],
    ["⭐・amazon-reviews", "Amazon review updates."],
    ["💬・book-discussion", "General book discussion."],
    ["💡・reader-feedback", "Suggestions and reader feedback."]
  ]},
  { name: "[✍️ THE AUTHOR]", channels: [
    ["👤・about-brandon", "About author Brandon D. Coleman Jr."],
    ["✍️・writing-journey", "Writing journey and reflections."],
    ["🌅・family-and-memories", "Family memories and inspiration."],
    ["📸・behind-the-books", "Behind-the-scenes author content."]
  ]},
  { name: "[💬 COMMUNITY]", channels: [
    ["💬・general-chat", "Community conversation."],
    ["❤️・introductions", "Introduce yourself to the community."],
    ["🎉・community-events", "Community activities and celebrations."],
    ["📸・community-media", "Community photos and media."],
    ["💡・suggestions", "Ideas to improve the community."]
  ]},
  { name: "[📺 MEDIA]", channels: [
    ["📖・about-media", "Official media and social links."],
    ["▶️・youtube", "YouTube updates."],
    ["📸・instagram", "Instagram updates."],
    ["📘・facebook", "Facebook updates."],
    ["📱・social-media", "All official social media updates."],
    ["🎵・music-projects", "Music and creative projects."]
  ]},
  { name: "[📚 EIGHT-BOOK READING CLUB]", channels: [
    ["💬・book-discussions", "Reading club discussions."],
    ["🗓️・reading-challenges", "Reading challenges and progress."],
    ...BOOKS.map((_, n) => ["📖・book-" + (n + 1) + "-discussion", "Discussion room for Book " + (n + 1) + "."])
  ]},
  { name: "[✍️ AUTHOR’S CORNER]", channels: [
    ["✍️・author-updates", "Updates directly from the author."],
    ["📝・writing-room", "Writing process and creative notes."],
    ["💡・story-suggestions", "Story and content suggestions."],
    ["🎤・author-qa", "Questions for the author."]
  ]},
  { name: "[🛍️ BRANDON BOOKS & STORIES SHOP]", channels: [
    ["🛍️・shop-announcements", "Shop announcements."],
    ["📦・customer-support", "Customer support."],
    ["💳・purchasing-help", "Help with purchasing books."],
    ["🎁・special-offers", "Special offers and promotions."]
  ]},
  { name: "[🎫 SUPPORT CENTER]", channels: [
    ["🎫・open-a-ticket", "Open a private support ticket."],
    ["📚・support-faq", "Frequently asked support questions."]
  ]},
  { name: "[🎊 EVENTS & GIVEAWAYS]", channels: [
    ["🎊・events-and-giveaways", "Events and giveaway announcements."],
    ["🏆・reader-spotlight", "Celebrate readers and community members."]
  ]},
  { name: "[🤖 BOT CENTER]", channels: [
    ["🤖・bot-commands", "Available bot commands."],
    ["📊・bot-status", "Bot health and status updates."],
    ["📋・bot-updates", "Bot release notes and changes."]
  ]},
  { name: "[🔒 STAFF HEADQUARTERS]", private: true, channels: [
    ["🔒・staff-chat", "Private staff conversation."],
    ["📢・staff-announcements", "Private staff announcements."],
    ["📋・applications", "Staff and community applications."],
    ["🛡️・moderation-logs", "Moderation records."],
    ["🔐・ticket-transcripts-private", "Private support ticket transcripts."]
  ]},
  { name: "[📊 SERVER LOGS]", private: true, channels: [
    ["🔐・staff-activity-log", "Private staff activity log."],
    ["🔐・server-activity-log", "Private server activity log."]
  ]}
];

function owner(i) {
  return Boolean(process.env.OWNER_ID && i.user.id === process.env.OWNER_ID) ||
    Boolean(i.guild && i.guild.ownerId === i.user.id);
}
function makeEmbed(title, description, color = 0x5865F2) {
  return new EmbedBuilder().setColor(color).setTitle(title).setDescription(description)
    .setFooter({ text: "Brandon Books & Stories • Protected Full Rebuild" });
}
async function preview(i) {
  await i.guild.channels.fetch();
  await i.guild.roles.fetch();
  const channels = [...i.guild.channels.cache.values()];
  const userRoles = [...i.guild.roles.cache.values()].filter(r => r.id !== i.guild.id && !r.managed);
  const categories = CATEGORIES.length;
  const channelCount = CATEGORIES.reduce((n, c) => n + c.channels.length, 0);
  const oldChannels = channels.filter(c => !c.managed);
  const managedRoles = [...i.guild.roles.cache.values()].filter(r => r.managed).length;
  const description = [
    "This is a **full rebuild**. The existing server layout will be removed and replaced.",
    "",
    "**Current server items scheduled for removal**",
    "• Categories and channels: **" + oldChannels.length + "**",
    "• Non-managed roles (excluding @everyone): **" + userRoles.length + "**",
    "• Discord-managed roles preserved: **" + managedRoles + "**",
    "",
    "**New layout to create**",
    "• Categories: **" + categories + "**",
    "• Text channels: **" + channelCount + "**",
    "• New community roles: **" + ROLE_SPECS.length + "**",
    "",
    "**Will be preserved:** @everyone, Discord-managed bot/integration roles, the bot account, and the server itself.",
    "**Will be lost:** messages, channel history, old role assignments, old channel/category permissions, and existing channel-specific settings.",
    "",
    "The bot will create the replacement layout only after your typed confirmation. If Discord rejects any deletion or creation, the command will report the failure; it cannot restore deleted messages."
  ].join("\n");
  return { description, oldChannels: oldChannels.length, oldRoles: userRoles.length, categories, channelCount };
}
async function executeRebuild(guild) {
  const report = { channelsDeleted: 0, rolesDeleted: 0, rolesCreated: 0, categoriesCreated: 0, channelsCreated: 0, errors: [] };
  await guild.channels.fetch();
  await guild.roles.fetch();
  const allChannels = [...guild.channels.cache.values()].sort((a, b) =>
    (a.type === ChannelType.GuildCategory ? 1 : 0) - (b.type === ChannelType.GuildCategory ? 1 : 0)
  );
  for (const channel of allChannels) {
    try { await channel.delete("Brandon Books & Stories full server rebuild"); report.channelsDeleted++; }
    catch (e) { report.errors.push("Delete channel " + channel.name + ": " + e.message); }
  }
  const allRoles = [...guild.roles.cache.values()].filter(r => r.id !== guild.id && !r.managed).sort((a,b)=>a.position-b.position);
  for (const role of allRoles) {
    try { await role.delete("Brandon Books & Stories full server rebuild"); report.rolesDeleted++; }
    catch (e) { report.errors.push("Delete role " + role.name + ": " + e.message); }
  }
  const createdRoles = new Map();
  for (const spec of ROLE_SPECS) {
    try {
      const role = await guild.roles.create({ name: spec.name, color: spec.color, permissions: spec.permissions, reason: "Brandon Books & Stories clean role rebuild" });
      createdRoles.set(spec.name, role);
      report.rolesCreated++;
    } catch (e) { report.errors.push("Create role " + spec.name + ": " + e.message); }
  }
  try {
    const ownerRole = createdRoles.get("👑 Owner");
    if (ownerRole) {
      const member = await guild.members.fetch(guild.ownerId);
      await member.roles.add(ownerRole, "Restore owner role after full rebuild");
    }
  } catch (e) { report.errors.push("Assign owner role: " + e.message); }
  try {
    const memberRole = createdRoles.get("👤 Member");
    const botsRole = createdRoles.get("🤖 Bots");
    const members = await guild.members.fetch();
    for (const member of members.values()) {
      if (member.id === guild.ownerId) continue;
      const defaultRole = member.user.bot ? botsRole : memberRole;
      if (defaultRole) await member.roles.add(defaultRole, "Restore default role after full server rebuild").catch(e => report.errors.push("Assign default role to " + member.user.tag + ": " + e.message));
    }
  } catch (e) { report.errors.push("Restore existing member roles: " + e.message); }

  for (const spec of CATEGORIES) {
    try {
      const overwrites = [];
      if (spec.private) {
        overwrites.push({ id: guild.roles.everyone.id, deny: [PermissionFlagsBits.ViewChannel] });
        for (const name of STAFF) {
          const role = createdRoles.get(name);
          if (role) overwrites.push({ id: role.id, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.ReadMessageHistory] });
        }
        overwrites.push({ id: guild.client.user.id, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.ReadMessageHistory, PermissionFlagsBits.ManageChannels] });
      }
      const category = await guild.channels.create({
        name: spec.name, type: ChannelType.GuildCategory, permissionOverwrites: overwrites,
        reason: "Brandon Books & Stories clean server structure"
      });
      report.categoriesCreated++;
      for (const [name, topic] of spec.channels) {
        try {
          await guild.channels.create({
            name, type: ChannelType.GuildText, parent: category.id, topic: topic.slice(0, 1024),
            reason: "Brandon Books & Stories clean server structure"
          });
          report.channelsCreated++;
        } catch (e) { report.errors.push("Create channel " + name + ": " + e.message); }
      }
    } catch (e) { report.errors.push("Create category " + spec.name + ": " + e.message); }
  }
  return report;
}

async function repairStaffAccess(guild) {
  const report = { rolesCreated: [], rolesExisting: [], roleErrors: [], categoriesUpdated: [], categoryErrors: [], channelsChecked: 0, accessFailures: [] };
  await guild.roles.fetch();
  await guild.channels.fetch();
  const missing = [
    { name: "👑 Owner", color: 0xF1C40F },
    { name: "🛠️ Administrator", color: 0xE74C3C },
    { name: "🛡️ Moderator", color: 0x3498DB }
  ];
  const roles = new Map();
  for (const spec of missing) {
    let role = guild.roles.cache.find(r => r.name === spec.name);
    if (role) report.rolesExisting.push(spec.name);
    else {
      try {
        role = await guild.roles.create({
          name: spec.name,
          color: spec.color,
          permissions: [],
          reason: "Restore missing Brandon Books & Stories staff access roles"
        });
        report.rolesCreated.push(spec.name);
      } catch (e) {
        report.roleErrors.push(spec.name + ": " + e.message);
      }
    }
    if (role) roles.set(spec.name, role);
  }
  for (const name of STAFF) {
    const role = roles.get(name) || guild.roles.cache.find(r => r.name === name);
    if (role) roles.set(name, role);
    else report.roleErrors.push(name + ": role is unavailable");
  }
  const privateCategories = ["[🔒 STAFF HEADQUARTERS]", "[📊 SERVER LOGS]"];
  for (const categoryName of privateCategories) {
    const category = guild.channels.cache.find(c => c.type === ChannelType.GuildCategory && c.name === categoryName);
    if (!category) {
      report.categoryErrors.push(categoryName + ": category not found");
      continue;
    }
    try {
      await category.permissionOverwrites.edit(guild.roles.everyone, {
        ViewChannel: false,
        SendMessages: false,
        ReadMessageHistory: false
      }, { reason: "Keep staff-only categories private" });
      for (const name of STAFF) {
        const role = roles.get(name);
        if (!role) continue;
        await category.permissionOverwrites.edit(role, {
          ViewChannel: true,
          SendMessages: true,
          ReadMessageHistory: true
        }, { reason: "Grant authorized staff access to private category" });
      }
      await category.permissionOverwrites.edit(guild.client.user.id, {
        ViewChannel: true,
        SendMessages: true,
        ReadMessageHistory: true,
        ManageChannels: true
      }, { reason: "Keep bot access to staff operations categories" });
      report.categoriesUpdated.push(categoryName);
      for (const channel of guild.channels.cache.filter(c => c.parentId === category.id && c.isTextBased()).values()) {
        report.channelsChecked++;
        for (const name of STAFF) {
          const role = roles.get(name);
          if (role && !channel.permissionsFor(role)?.has(PermissionFlagsBits.ViewChannel)) {
            report.accessFailures.push(channel.name + " — " + name);
          }
        }
      }
    } catch (e) {
      report.categoryErrors.push(categoryName + ": " + e.message);
    }
  }
  return report;
}

async function handleRebuildInteraction(i) {

  if (i.isChatInputCommand() && i.commandName === "repair-staff-access") {
    if (!owner(i)) {
      await i.reply({ content: "🔒 Only the server owner can run this repair.", flags: MessageFlags.Ephemeral });
      return true;
    }
    if (!i.guild) {
      await i.reply({ content: "Run this command inside the Brandon Books & Stories server.", flags: MessageFlags.Ephemeral });
      return true;
    }
    await i.deferReply({ flags: MessageFlags.Ephemeral });
    try {
      const r = await repairStaffAccess(i.guild);
      const lines = [
        "**Staff roles created:** " + (r.rolesCreated.join(", ") || "None"),
        "**Staff roles already present:** " + (r.rolesExisting.join(", ") || "None"),
        "**Private categories updated:** " + (r.categoriesUpdated.join(", ") || "None"),
        "**Private channels checked:** " + r.channelsChecked,
        "**Access verification issues:** " + r.accessFailures.length,
        r.accessFailures.length ? r.accessFailures.slice(0, 10).map(x => "• " + x).join("\n") : "",
        "**Role/category errors:** " + (r.roleErrors.length + r.categoryErrors.length),
        [...r.roleErrors, ...r.categoryErrors].slice(0, 10).map(x => "• " + x).join("\n")
      ].filter(Boolean).join("\n");
      await i.editReply({ embeds: [makeEmbed("🔐 Staff Access Repair & Check", lines, (r.roleErrors.length + r.categoryErrors.length + r.accessFailures.length) ? 0xF1C40F : 0x57F287)] });
    } catch (e) {
      await i.editReply({ content: "❌ Staff access repair stopped: " + e.message });
    }
    return true;
  }

  if (i.isChatInputCommand() && i.commandName === "rebuild-server") {
    if (!owner(i)) { await i.reply({ content: "🔒 Only the server owner or configured bot owner can run this command.", flags: MessageFlags.Ephemeral }); return true; }
    if (!i.guild) { await i.reply({ content: "Run this command inside the Brandon Books & Stories server.", flags: MessageFlags.Ephemeral }); return true; }
    const p = await preview(i);
    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId("bbs-rebuild:review").setLabel("Review Final Confirmation").setStyle(ButtonStyle.Danger)
    );
    await i.reply({ embeds: [makeEmbed("⚠️ Full Server Rebuild Preview", p.description, 0xED4245)], components: [row], flags: MessageFlags.Ephemeral });
    return true;
  }
  if (i.isButton() && i.customId === "bbs-rebuild:review") {
    if (!owner(i)) { await i.reply({ content: "🔒 Only the server owner can continue.", flags: MessageFlags.Ephemeral }); return true; }
    const modal = new ModalBuilder().setCustomId("bbs-rebuild:confirm").setTitle("Final destructive confirmation");
    const field = new TextInputBuilder().setCustomId("confirmation").setLabel('Type exactly: ' + PHRASE).setStyle(TextInputStyle.Short).setRequired(true).setMaxLength(40);
    modal.addComponents(new ActionRowBuilder().addComponents(field));
    await i.showModal(modal);
    return true;
  }
  if (i.isModalSubmit() && i.customId === "bbs-rebuild:confirm") {
    if (!owner(i)) { await i.reply({ content: "🔒 Only the server owner can confirm.", flags: MessageFlags.Ephemeral }); return true; }
    if (i.fields.getTextInputValue("confirmation").trim() !== PHRASE) {
      await i.reply({ content: "Confirmation did not match. Nothing was changed or deleted.", flags: MessageFlags.Ephemeral });
      return true;
    }
    await i.deferReply({ flags: MessageFlags.Ephemeral });
    try {
      const r = await executeRebuild(i.guild);
      const summary = [
        "**Deleted:** " + r.channelsDeleted + " old channels/categories · " + r.rolesDeleted + " old roles",
        "**Created:** " + r.rolesCreated + "/" + ROLE_SPECS.length + " roles · " + r.categoriesCreated + "/" + CATEGORIES.length + " categories · " + r.channelsCreated + "/" + CATEGORIES.reduce((n,c)=>n+c.channels.length,0) + " channels",
        "**Errors:** " + r.errors.length,
        r.errors.length ? "\n" + r.errors.slice(0, 12).map(e => "• " + e).join("\n") : "",
        "",
        "The server has been rebuilt. Run /server-list to inspect the new layout."
      ].join("\n");
      await i.editReply({ embeds: [makeEmbed(r.errors.length ? "⚠️ Rebuild Finished — Review Errors" : "✅ Server Rebuild Complete", summary, r.errors.length ? 0xF1C40F : 0x57F287)] });
    } catch (e) {
      await i.editReply({ content: "❌ Rebuild stopped: " + e.message + ". Some earlier deletions may already have happened; check the server inventory before retrying." });
    }
    return true;
  }
  return false;
}
module.exports = { handleRebuildInteraction };
