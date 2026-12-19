const { ActionRowBuilder, ButtonBuilder, ButtonStyle, EmbedBuilder, ChannelType, MessageFlags } = require("discord.js");

const WEBSITE_URL = process.env.WEBSITE_URL || "https://brandon-books-stories-bot-website.vercel.app/";
const DISCORD_URL = "https://discord.gg/mTjFkvpPe";
const MARKER = "BBS:AUTO:SERVER-GUIDE";
const BOOKS = [
  "1. Foundations",
  "2. Part 2 — Continuing the Journey",
  "3. The Journey Continues",
  "4. The Memories We Carry Forward",
  "5. The Journey Continues",
  "6. The Pages Still Waiting",
  "7. The Legacy of Her Love — The Memories, Lessons, and Love That Never Fade",
  "8. The Next Good Step — Keep Going… God’s Plan is Worth It"
];

function isManagement(i) {
  if (Boolean(process.env.OWNER_ID && i.user.id === process.env.OWNER_ID) || Boolean(i.guild && i.guild.ownerId === i.user.id) || i.memberPermissions?.has("Administrator")) return true;
  return Boolean(i.member?.roles?.cache?.some(r => ["👑 Owner", "📋 Management", "🛠️ Administrator"].includes(r.name)));
}

function guidePayload() {
  const first = new EmbedBuilder()
    .setColor(0xD4AF37)
    .setTitle("📚 Brandon Books & Stories — Complete Reader Guide")
    .setDescription(
      "Welcome to **Brandon Books & Stories**, the reader community of author **Brandon D. Coleman Jr.**\n" +
      "Our motto: **📖 Real Stories • Bigger Purpose**\n\n" +
      "Explore the *My Life Story With Grandma* eight-book collection, connect with readers, share your thoughts, and follow the latest author and publishing news.\n\n" +
      "**THE EIGHT-BOOK COLLECTION**\n" + BOOKS.map(x => "• " + x).join("\n") +
      "\n\nBook 8 carries the message: *A Journey of Faith, Growth, and New Beginnings.*"
    )
    .setFooter({ text: MARKER });

  const second = new EmbedBuilder()
    .setColor(0x5865F2)
    .setTitle("🤝 How to Take Part")
    .setDescription(
      "**GETTING STARTED**\n" +
      "• Read the server rules and be respectful to every member.\n" +
      "• Use **/readerroles** to select the Book Lover interest role.\n" +
      "• Browse **#📚・book-library** and join the book discussions.\n\n" +
      "**READERS & REVIEWS**\n" +
      "• Use **/books** to view the collection.\n" +
      "• Use **/recommend** for a reading suggestion.\n" +
      "• Use **/review** to submit a reader review.\n" +
      "• Use **/feedback** to send private feedback to staff.\n\n" +
      "**VIP READER PROGRAM**\n" +
      "VIP Reader is a recognition role awarded by authorized staff. It is not self-assigned. Staff can use **/vipgrant** to recognize a member.\n\n" +
      "**SUPPORT, EVENTS & UPDATES**\n" +
      "• Open a private support ticket in **#🎫・open-a-ticket**.\n" +
      "• Watch **#🎊・events-and-giveaways** for reader events and giveaways.\n" +
      "• Follow **#✍️・author-updates** and **#📢・announcements** for news.\n\n" +
      "**USEFUL COMMANDS**\n" +
      "**/help** — command list · **/about** — about the author · **/website** — official website · **/serverinfo** — server information"
    )
    .setFooter({ text: MARKER })
    .setTimestamp();

  const links = new ActionRowBuilder().addComponents(
    new ButtonBuilder().setLabel("Official Website").setStyle(ButtonStyle.Link).setURL(WEBSITE_URL),
    new ButtonBuilder().setLabel("Discord Community").setStyle(ButtonStyle.Link).setURL(DISCORD_URL)
  );
  return { embeds: [first, second], components: [links], allowedMentions: { parse: [] } };
}

async function handleServerGuideCommand(i) {
  if (!i.isChatInputCommand() || !["server-guide", "server-guide-update"].includes(i.commandName)) return false;
  if (!isManagement(i)) {
    await i.reply({ content: "🔒 Management or Administrator access required.", flags: MessageFlags.Ephemeral });
    return true;
  }
  await i.deferReply({ flags: MessageFlags.Ephemeral });
  const guild = i.guild;
  if (!guild) {
    await i.editReply("Use this command inside the Brandon Books & Stories Discord server.");
    return true;
  }

  const target = guild.channels.cache.find(c =>
    c.type === ChannelType.GuildText && ["📚・book-library", "📚・book-discussions", "👋・welcome"].includes(c.name)
  ) || (i.channel?.isTextBased() ? i.channel : null);

  if (!target) {
    await i.editReply("I couldn't find a suitable text channel. Please run this command in the channel where the reader guide should appear.");
    return true;
  }

  const messages = await target.messages.fetch({ limit: 100 }).catch(() => null);
  const existing = messages?.find(m =>
    m.author.id === i.client.user.id && m.embeds.some(e => e.footer?.text === MARKER)
  );

  if (i.commandName === "server-guide-update" && !existing) {
    await i.editReply("No existing guide was found in " + target.toString() + ". Use **/server-guide** to publish the first copy.");
    return true;
  }

  const payload = guidePayload();
  if (existing) {
    await existing.edit(payload);
    await i.editReply("✅ The existing reader guide has been updated in " + target.toString() + ". No duplicate was posted.");
  } else {
    await target.send(payload);
    await i.editReply("✅ The complete reader guide has been published in " + target.toString() + ".");
  }
  return true;
}

module.exports = { handleServerGuideCommand };
