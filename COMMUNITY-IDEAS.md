# Brandon Books & Stories — Community Growth Ideas

## Discord: create reasons for readers to return
- ✅ Weekly Reader Question: automatically posts every Monday at 10:00 AM America/Chicago in an existing discussion channel, with a duplicate-check marker.
- Monthly book-club chat: talk about a selected installment or theme; participation is optional.
- Behind the Pages: short author updates about writing, editing, cover art, and publishing milestones.
- ✅ Reader interest roles: Book Lover, New Releases, Behind the Pages, Creative Projects, and Events; members opt in with `/readerroles`, and role pings remain optional.
- Cover/title reveal polls when the author has concepts ready to share.
- Author Q&A or community live chat, with questions gathered ahead of time.
- Reader spotlight only with the member’s consent; never invent testimonials or engagement stats.
- Suggestions channel with staff review and status updates.

## Suggested channels (only add if not already present)
- 📚・book-club — focused title/theme discussion
- 💭・reader-lounge — casual conversation
- ✍️・writing-corner — community members discuss their writing
- 🎉・events — event announcements and recaps
- 💡・reader-ideas — ideas and suggestions
- 📸・community-creations — member art or book-related creations, with clear posting rules

## Website roadmap
- Keep a visible Discord CTA with an explanation of the value (reader talk, author updates, prompts, events).
- Maintain a responsive book catalog, accurate book status and retailer links.
- Publish only genuine, permissioned reader testimonials.
- Consider newsletter opt-in only once the author can consistently manage it and has a privacy policy.
- Place community join prompts after book catalog and author updates.

## Bot feature ideas
- /reading-prompt — staff-run weekly prompt
- /bookclub — show selected book/theme and next discussion
- /reader-roles — self-select reader interests
- /suggestion — moderated feedback intake
- /event — event posting/reminders
- Existing welcome flow, reader roles, book catalog, and support tools are preserved; do not create duplicate channels during upgrades.
- Staff permission checks, no default mass pings, and private application/review content excluded from public logs

## Keep the community welcoming
Share only what members feel comfortable sharing. Avoid pressure to disclose sensitive personal or family details. Set expectations, moderate respectfully, and add channels only when the community asks for them.

## Implemented automation
- Weekly reader question scheduler is active in the Discord bot; it uses an existing discussion channel and does not require new channels.
- Book catalog and publishing asset changes trigger GitHub Actions and refresh the existing pinned catalog post.
- Social and website update webhooks continue to route to the existing social channels with duplicate suppression.
- KDP Kindle, paperback, and hardcover statuses remain separately tracked in `BOOK-CATALOG.md`; update them only from verified KDP information.
