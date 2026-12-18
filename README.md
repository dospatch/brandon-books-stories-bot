# Brandon Books & Stories

Discord bot and community system for **Brandon D. Coleman Jr. — Books & Stories**.

**Tagline:** 📖 Real Stories • Bigger Purpose

This repository powers the Brandon Books & Stories Discord community, including server setup, community information, applications, reader reviews, private feedback, announcements, deployment notifications, and the connected public website.

## Project Structure

```
brandon-books-stories-bot/
├── .github/
│   └── workflows/
│       └── deploy-notification.yml
├── src/
│   ├── index.js
│   ├── applications.js
│   └── reviews.js
├── website/
│   ├── index.html
│   ├── styles.css
│   ├── changelog.html
│   └── changelog.js
├── .env.example
├── CHANGELOG.md
├── Dockerfile
├── package.json
├── railway.json
└── README.md
```

## Discord Bot Features

### Community Commands

- `/help` — View available bot commands.
- `/ping` — Check bot response.
- `/books` — Browse all eight books with illustrated cover previews and official links.\n- `/reading-room` — Open the Reading Room community guide.\n- `/reading-challenge` — Launch a staff-managed reader challenge.\n- `/reading-checkin` — Share reading progress with the community.\n- `/vip-spotlight` — Recognize a VIP Reader (staff only).
- `/recommend` — Get a reading recommendation by theme.
- `/about` — Learn about Brandon and the creative project.
- `/aboutmedia` — Show official media links.
- `/community` — Learn how members can participate.
- `/website` — Access the public Books & Stories website.
- `/serverinfo` — View community server information.
- `/announce` — Post an official community announcement (owner only).
- `/authorupdate` — Publish an author or creative-project update (owner only).
- `/giveaway` — Publish a giveaway announcement (owner only; entry tracking is manual).
- `/promotion` — Post the current Book 1 promotion (owner only).
- `/publishingupdate` — Post the latest publishing update (owner only).
- `/readerprompt` — Post a discussion starter (staff only).
- `/setup` — Preview and confirm the complete Brandon Books & Stories server setup (owner only).
- `/setup-author-server` — Backward-compatible alias for `/setup`.
- `/readerroles` — Let members choose the Book Lover interest role.
- `/vipgrant` — Award VIP Reader status (staff only).
- `/event` — Publish a reader community event (owner only).
- `/staff` — Open the private staff dashboard.
- `/apply` — Start a private community application.
- `/review` — Submit a reader review for a book.
- `/feedback` — Send private feedback to staff.
- `/ping` and `/help` — Check bot response and list commands.

## Complete Discord Server Setup

The `/setup` command (and legacy `/setup-author-server` alias) first displays a preview and requires owner confirmation. It creates missing roles, categories, and channels for onboarding, the eight-book reading club, the author corner, community, shop, support, events, bot updates, staff headquarters, and logs. It adds an idempotent welcome panel and support ticket panel. Existing channels are preserved: the setup does not delete, move, or overwrite existing channel customizations. Existing roles are not re-permissioned. New Administrator and Moderator roles receive scoped permissions rather than Discord Administrator permission; assign staff roles manually and keep the bot role above roles it must manage.

New members receive the `👤 Member` role and a welcome message. Enable the **Server Members Intent** in the Discord Developer Portal for automatic join handling. Members can use `/readerroles` for the Book Lover role; staff can use `/vipgrant` to award VIP Reader status and `/vip-spotlight` to celebrate a reader. Members use `/reading-checkin` to share progress. Staff launch challenges with `/reading-challenge`; `/reading-room` points readers to community spaces. `/giveaway` posts a giveaway with 🎉 reaction entries and manual winner selection; `/event` publishes community event announcements.

Support tickets are private to the opener, the bot, and configured staff roles. Closing a ticket saves a text transcript in `🔐・ticket-transcripts-private` before the ticket channel is removed.

## Reader Reviews

The `/review` system lets readers select a book and submit a 1–5 rating, written review, and optional favorite part. Approved submissions are published to `⭐・reader-reviews`.

Website reviews use the Vercel `/api/review` endpoint and are forwarded to the running Discord bot's `/reviews/webhook` endpoint, where they are posted automatically in `⭐・reader-reviews`.

## Amazon Review Alerts

The bot accepts authenticated review-alert events at `POST /amazon-reviews/webhook` and posts them to `⭐・amazon-reviews`. Configure `AMAZON_REVIEW_WEBHOOK_SECRET` in the hosting environment and send it as the `x-amazon-review-secret` header. Payload fields: `book` (required), `rating` (1–5), `url` (HTTPS public Amazon review/listing URL), and optional `reviewerName`, `title`, `review`, `asin`, `date`, and `id`. Duplicate events are suppressed using the supplied review ID or URL.

**Important:** This webhook is the Discord delivery endpoint, not an Amazon review feed. Amazon's Customer Feedback API provides aggregated review-topic insights rather than a general real-time feed of individual public reviews. Connect a permitted review-monitoring source that can send webhooks before expecting automatic detections. Only include reviewer information publicly displayed by Amazon; do not send private personal data.

## Deployment Verification

The production bot registers its slash commands directly to the Brandon Books & Stories guild on startup. The command set includes the Reading Room, reading challenge/check-in, VIP spotlight, and staff dashboard tools.

## Official Website, Social & Community Links

- **Website:** https://brandon-books-stories-bot-website.vercel.app/
- **GitHub Project:** https://github.com/dospatch/brandon-books-stories-bot
- **TikTok — Brandon the Author:** https://www.tiktok.com/@brandontheauthor?_r=1&_t=ZP-9Bx4STfBOwA
- **TikTok Group Chat:** https://tiktok.me/group/ZPNqxGFtd/
- **Discord Community:** https://discord.gg/mTjFkvpPe
- **Facebook Page:** https://www.facebook.com/share/1CH65gBALt/
- **Facebook Group:** https://www.facebook.com/share/g/1BsQpbvqai/
- **YouTube — Brandon Books & Stories:** https://youtube.com/@brandonbooksstories?si=S0d0ZbeWaWZqoi-o
- **Instagram:** https://www.instagram.com/brandonbooksandstories/

## Project

**Brandon D. Coleman Jr. — Books & Stories**

📖 Real Stories • Bigger Purpose


<!-- Deployment trigger: staff dashboard + website review bridge -->


## Amazon review alerts

- The owner-only `/amazonreview` slash command posts a review that the author has verified to the `⭐・amazon-reviews` channel.
- The `POST /amazon-reviews/webhook` endpoint accepts a JSON review notification when the request includes the `x-amazon-review-secret` header matching `AMAZON_REVIEW_WEBHOOK_SECRET`.
- Required payload fields: `book`, `rating` (integer 1–5), and `url` (HTTPS). Optional fields: `review`, `title`, `reviewerName`, `asin`, `date`, and `id`.
- This endpoint delivers notifications; it does not itself discover reviews. Amazon's Customer Feedback API provides review-topic insights rather than a general real-time feed of individual public reviews. Connect a permitted monitoring provider or submit verified reviews with `/amazonreview`.


## Social publishing bridge

The bot exposes an authenticated `POST /social/webhook` endpoint. Configure `SOCIAL_WEBHOOK_SECRET` in the Render environment and send it in the `x-social-webhook-secret` header. Supported sources include Instagram, Facebook, TikTok, YouTube, website, books, and music. Social updates are routed to the matching community channels and duplicate messages are suppressed.

The optional Metricool polling bridge starts automatically when `METRICOOL_API_TOKEN`, `METRICOOL_USER_ID`, and `METRICOOL_BLOG_ID` are configured. YouTube RSS updates can also be forwarded to Discord.

## Render deployment

The repository includes a Render Blueprint at `render.yaml`. Connect the repository using **New → Blueprint** and add the private environment values when prompted. Required: `DISCORD_TOKEN`. The review and social webhook secrets are optional until their respective integrations are used. Never commit real tokens or webhook secrets.

The free Render web-service plan may spin down when idle; continuous Discord availability is therefore not guaranteed on the free tier.

## Eight-book catalog

The website catalog and Discord review selector include all eight official titles. Amazon listing links are shown where available; search links are used when a direct listing URL has not yet been verified.


### Website environment variables

In the Vercel project settings, configure:
- `BBS_BOT_REVIEW_WEBHOOK_URL`: the Render service URL followed by `/reviews/webhook`.
- `BBS_BOT_REVIEW_WEBHOOK_SECRET`: the same private value as Render's `SOCIAL_WEBHOOK_SECRET`.

In GitHub repository Actions secrets, configure:
- `BOOK_UPDATES_WEBHOOK_URL`: the Render service URL followed by `/social/webhook`.
- `SOCIAL_WEBHOOK_SECRET`: the same private value configured in Render.\n- `BBS_AUTHOR_UPDATE_SECRET` (or reuse `SOCIAL_WEBHOOK_SECRET`): shared author-dashboard key. The Author Command Center at `/author-dashboard.html` asks the owner for this key and forwards updates to Discord.\n- `BBS_BOT_SOCIAL_WEBHOOK_URL` (optional): Render bot `/social/webhook` URL; defaults to the existing Brandon Books & Stories Render service endpoint.

These values are intentionally not committed to the repository. Add them after Render provides the deployed service URL.

## Cloudflare Worker relay configuration

The Worker named `brandon-books-stories-bot` provides `/api/review` and `/api/author-update` relays. The website API routes forward through `BBS_CLOUDFLARE_WORKER_URL` (defaulting to the configured workers.dev hostname).

Set the following in Cloudflare Worker Production **Runtime variables and secrets**; do not commit secret values:
- `BBS_BOT_WEBHOOK_URL`: `https://brandon-books-stories-bot-3n4n.onrender.com/social/webhook`
- `SOCIAL_WEBHOOK_SECRET`: exactly the same secret value configured on Render for the bot’s social webhook
- `BBS_AUTHOR_UPDATE_SECRET`: the private author dashboard key; must match the key in Vercel and is used to authorize the `/api/author-update` request
- `BBS_BOT_REVIEW_WEBHOOK_URL`: optional explicit Render review webhook URL; otherwise the Worker derives `/reviews/webhook` from `BBS_BOT_WEBHOOK_URL`\n\nThe Worker uses `SOCIAL_WEBHOOK_SECRET` for its authenticated request to Render. Keep this value identical to Render's `SOCIAL_WEBHOOK_SECRET`. `BBS_AUTHOR_UPDATE_SECRET` is separate and authorizes the private author dashboard.

Set Vercel project environment variable `BBS_CLOUDFLARE_WORKER_URL` to the Worker’s HTTPS workers.dev URL (no trailing slash). Vercel must retain `BBS_AUTHOR_UPDATE_SECRET` for its author dashboard. Render retains `SOCIAL_WEBHOOK_SECRET`. Rotate any secret that was shared in an exposed context.

## Discord bot availability

Render Free web services may spin down after periods without inbound HTTP traffic. A persistent Discord Gateway connection alone does not count as inbound HTTP requests, so free compute cannot guarantee continuous online presence. A scheduled keep-alive can consume the workspace’s shared free instance-hours and risk other services. A paid Render instance is the reliable option for uninterrupted bot availability. The Worker should handle HTTP relays, not the Discord Gateway client.

## Reader community roadmap

See `COMMUNITY-IDEAS.md` for website, Discord onboarding, weekly reader prompts, book-club conversations, opt-in interest roles, and bot command ideas.

## Automated Reader Engagement

The bot now publishes one weekly reader question every Monday at 10:00 AM America/Chicago. It uses an existing book-discussion or general-chat channel, checks recent messages for a week-specific marker before posting, and does not create channels. Set `COMMUNITY_AUTOMATION_TIMEZONE` only if the server should use a different IANA time zone. The default is `America/Chicago`.

The existing publishing automation remains the source for book changes: commits to `BOOK-CATALOG.md`, `website/books.json`, manuscript files, and cover assets trigger the GitHub Actions book-catalog workflow. It refreshes the permanent pinned catalog post and sends a publishing announcement through the authenticated Render webhook. KDP format status must be updated in the catalog from verified KDP information; the bot does not claim to read private KDP status automatically.

No new Discord channels are required for the weekly reader question. Existing channels, roles, and the pinned Master Book Catalog are preserved.

### Reader Interest Roles

Members can use `/readerroles` to opt into up to five interest roles: **Book Lover**, **New Releases**, **Behind the Pages**, **Events**, and **Creative Projects**. The bot creates a missing interest role when a member first selects it, provided it has Manage Roles permission and its highest role is above the interest roles. These are opt-in roles; announcements do not automatically mass-ping members.

### Automatic Discord Bot Status Panel

The bot maintains a single status embed in Discord channel ID `1554746378788282378`. It refreshes that panel every 60 seconds with connection state, gateway ping, server count, uptime, and help information. The bot presence is set to Online while connected. To use a different channel later, set the Render environment variable `BOT_STATUS_CHANNEL_ID` to that channel's ID. The bot needs View Channel, Send Messages, and Read Message History permissions in the status channel.
