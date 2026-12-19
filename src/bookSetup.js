const fs = require("node:fs");
const path = require("node:path");
const { ChannelType, EmbedBuilder, PermissionFlagsBits, MessageFlags } = require("discord.js");

const CATALOG_MARKER = "BBS:MASTER:BOOK-CATALOG";
const SETUP_MARKER = "BBS:BOOKS:SETUP-ANNOUNCEMENT";
const CHANNELS = [
  { name: "📚・book-library", purpose: "Permanent Master Book Catalog" },
  { name: "📢・announcements", purpose: "Important author and publishing announcements" },
  { name: "🛒・where-to-buy", purpose: "Official book purchase links" },
  { name: "📱・social-media", purpose: "Website and social updates" }
];

function isManagement(i) {
  const ownerId = process.env.OWNER_ID || "";
  if (Boolean(ownerId && i.user.id === ownerId) || i.guild?.ownerId === i.user.id || i.memberPermissions?.has("Administrator")) return true;
  return Boolean(i.member?.roles?.cache?.some(r => ["👑 Owner", "📋 Management", "🛠️ Administrator"].includes(r.name)));
}

async function ensureTextChannel(guild, name, parentId) {
  let channel = guild.channels.cache.find(c => c.type === ChannelType.GuildText && c.name === name);
  if (channel) return { channel, created: false };
  channel = await guild.channels.create({
    name,
    type: ChannelType.GuildText,
    ...(parentId ? { parent: parentId } : {}),
    reason: "Brandon Books & Stories book automation setup"
  });
  return { channel, created: true };
}

async function upsertCatalog(channel, catalog) {
  const messages = await channel.messages.fetch({ limit: 100 });
  const existing = messages.find(m =>
    m.author?.id === channel.client.user.id &&
    m.embeds?.some(e => e.footer?.text === CATALOG_MARKER)
  );
  const embed = new EmbedBuilder()
    .setColor(0x5865F2)
    .setTitle("📚 Brandon Books & Stories — Master Book Catalog")
    .setDescription(catalog.slice(0, 4000))
    .setFooter({ text: CATALOG_MARKER })
    .setTimestamp(new Date());
  const payload = {
    content: "📚 **Official Master Book Catalog — kept up to date automatically.**",
    embeds: [embed]
  };
  if (existing) {
    await existing.edit(payload);
    return { updated: true, pinned: existing.pinned };
  }
  const message = await channel.send(payload);
  await message.pin().catch(error => console.warn("Catalog pin failed:", error.message));
  return { created: true, pinned: message.pinned };
}

async function postSetupAnnouncement(channel) {
  const messages = await channel.messages.fetch({ limit: 100 });
  const exists = messages.some(m =>
    m.author?.id === channel.client.user.id &&
    m.embeds?.some(e => e.footer?.text === SETUP_MARKER)
  );
  if (exists) return false;
  const announcement = new EmbedBuilder()
    .setColor(0x57F287)
    .setTitle("📚 Book Catalog Automation Is Set Up")
    .setDescription("The official Master Book Catalog is available in **#📚・book-library**. Book catalog changes published through GitHub can update the same pinned catalog post automatically. Important publishing announcements will appear here.")
    .setFooter({ text: SETUP_MARKER })
    .setTimestamp(new Date());
  await channel.send({ embeds: [announcement] });
  return true;
}

async function handleBooksSetupCommand(i) {
  if (!i.isChatInputCommand() || i.commandName !== "setup-books") return false;
  if (!i.guild) {
    await i.reply({ content: "Run this command inside your Brandon Books & Stories server.", flags: MessageFlags.Ephemeral });
    return true;
  }
  if (!isManagement(i)) {
    await i.reply({ content: "🔒 Management or Administrator access required to run /setup-books.", flags: MessageFlags.Ephemeral });
    return true;
  }

  await i.deferReply({ flags: MessageFlags.Ephemeral });
  const guild = i.guild;
  const me = guild.members.me || await guild.members.fetchMe();
  const missing = [];
  const created = [];
  const existing = [];
  const errors = [];

  try {
    const categoryName = "📖 BOOKS & STORIES";
    let category = guild.channels.cache.find(c => c.type === ChannelType.GuildCategory && c.name === categoryName);
    if (!category && me.permissions.has(PermissionFlagsBits.ManageChannels)) {
      category = await guild.channels.create({ name: categoryName, type: ChannelType.GuildCategory, reason: "Brandon Books & Stories book automation setup" });
      created.push(categoryName);
    }

    const targets = {};
    for (const item of CHANNELS) {
      try {
        const result = await ensureTextChannel(guild, item.name, category?.id);
        targets[item.name] = result.channel;
        (result.created ? created : existing).push(item.name);
      } catch (error) {
        missing.push(item.name);
        errors.push(item.name + ": " + (error.message || String(error)));
      }
    }

    const library = targets["📚・book-library"];
    if (library) {
      const perms = library.permissionsFor(me);
      const required = [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.ReadMessageHistory, PermissionFlagsBits.EmbedLinks];
      const absent = required.filter(p => !perms?.has(p));
      if (absent.length) errors.push("Bot is missing permissions in 📚・book-library: " + absent.join(", "));
      else {
        const catalogPath = path.join(process.cwd(), "BOOK-CATALOG.md");
        const catalog = fs.readFileSync(catalogPath, "utf8");
        const result = await upsertCatalog(library, catalog);
        existing.push(result.updated ? "Master Book Catalog updated in place" : "Master Book Catalog published");
      }
    }

    const announcements = targets["📢・announcements"];
    if (announcements) {
      const perms = announcements.permissionsFor(me);
      if (!perms?.has(PermissionFlagsBits.ViewChannel) || !perms?.has(PermissionFlagsBits.SendMessages) || !perms?.has(PermissionFlagsBits.EmbedLinks)) {
        errors.push("Bot needs View Channel, Send Messages, and Embed Links in 📢・announcements.");
      } else if (await postSetupAnnouncement(announcements)) {
        created.push("one-time setup announcement");
      } else {
        existing.push("setup announcement already present");
      }
    }

    const lines = [
      "**Book automation setup finished.**",
      "Channels created: " + (created.length ? created.join(", ") : "none"),
      "Channels already present: " + (existing.length ? existing.join(", ") : "none"),
      "Channels still missing: " + (missing.length ? missing.join(", ") : "none"),
      "Issues: " + (errors.length ? errors.join(" | ") : "none")
    ];
    await i.editReply({ content: lines.join("\n").slice(0, 1900) });
  } catch (error) {
    console.error("[SETUP BOOKS FAILED]", error);
    await i.editReply("❌ Book setup could not finish: " + (error.message || String(error)));
  }
  return true;
}

module.exports = { handleBooksSetupCommand };
