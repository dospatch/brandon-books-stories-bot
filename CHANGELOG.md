# Brandon Books & Stories — Changelog

## December 18, 2026

### Added
- Added automatic weekly reader questions every Monday at 10:00 AM America/Chicago.
- Weekly prompts reuse an existing book-discussion or general-chat channel and include duplicate protection, so no new Discord channels are created.
- Added retry backoff for temporary Discord delivery or permission failures.
- Restored the automatic Discord bot status panel in channel `1554746378788282378`; it updates the same status message every 60 seconds.- Expanded `/readerroles` to support Book Lover, New Releases, Behind the Pages, Events, and Creative Projects opt-in roles; missing roles are created only when a member selects them.
- Added the community automation module to the project's syntax-check workflow.

### Preserved
- Existing server channels, categories, roles, reader tools, social update routes, and the permanent pinned Master Book Catalog.
- GitHub-to-Discord publishing notifications and the separate Kindle, paperback, and hardcover status tracking in the master catalog.

### Notes
- KDP format status is announced only after the master catalog is updated from verified KDP information; the bot does not automatically access private KDP account status.
- The weekly reader question scheduler uses America/Chicago by default. Set COMMUNITY_AUTOMATION_TIMEZONE only if a different IANA time zone is desired.

## October 10, 2026

### Added
- Expanded `/books` to cover Books 1–5 and direct readers to the official website for current edition availability.
- Added `/recommend` for theme-based reading recommendations.
- Added owner-only `/giveaway` announcements with prize, entry instructions, and closing date/time.
- Added owner-only `/authorupdate` for author and creative-project announcements.
- Updated `/help` and the README command list.
- Preserved the existing welcome flow, reader reviews, private feedback, applications, staff tools, social bridge, publishing monitor, and server logging.

### Notes
- Giveaway announcements do not automatically collect entries or select a winner; those steps remain manual and must follow the posted rules.
- Book purchase links beyond the verified Book 1 links direct readers to the official website rather than guessing individual Amazon links.

## October 7, 2026

### Added
- Published the latest **My Life Story With Grandma** series status update to the public website.
- Added current publishing status for Books 1–5, including published, draft, in-review, and coming-soon formats.
- Added the official Discord `/publishingupdate` command so the owner can post the same update to `📢・announcements`.

### Publishing Status
- 📕 Book 1 — Foundations: Hardcover **PUBLISHED**
- 📗 Book 2 — New Horizons: Kindle **PUBLISHED**, Paperback **PUBLISHED**, Hardcover **DRAFT / SETUP**
- 📘 Book 3 — The Journey Continues: Kindle **PUBLISHED**, Paperback **PUBLISHED**, Hardcover **IN REVIEW**
- 📙 Book 4 — The Memories We Carry Forward: Kindle **PUBLISHED**, Paperback **IN REVIEW**, Hardcover **DRAFT**
- 📔 Book 5 — Part 5: The Journey Continues: Kindle **PUBLISHED**, Paperback **PUBLISHED**, Hardcover **COMING SOON**

# Brandon Books & Stories — Changelog

All public website and project updates are tracked from the Brandon Books & Stories GitHub project.

## September 30, 2026

### Added
- Public changelog page connected to the project commit history.
- Website update section for readers and community members.
- Direct Discord community link from the website.
- Changelog link in the site navigation/footer.

### Improved
- Website navigation now includes Stories and Updates.
- Home page now highlights the latest update history.
- Contact section now uses the official community link instead of an unverified email address.

### Changed
- Website messaging was refined to better present Brandon Books & Stories as the central home for books, stories, memories, and creative projects.
- Changelog tracking is designed to update from GitHub activity rather than requiring a separate manual website update.

## Earlier Project Updates

- Added Brandon Books & Stories Discord community structure.
- Added welcome and community rules.
- Added private community applications.
- Added book, author, community, website, server information, and bot commands.
- Added deployment status reporting.
- Repaired Discord command registration and bot startup.
