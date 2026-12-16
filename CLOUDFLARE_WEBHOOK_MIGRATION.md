# Cloudflare Worker — Website webhook relay migration

This Worker scaffold provides two POST endpoints:
- `/api/review`
- `/api/author-update`

It is intentionally a separate service. Render remains the persistent Discord Gateway bot host, and Vercel remains the website host.

## Configure Worker bindings
Add these in Cloudflare Worker Settings > Variables and Secrets:
- `BBS_BOT_WEBHOOK_URL`: HTTPS Render bot webhook URL (currently the social webhook endpoint).
- `SOCIAL_WEBHOOK_SECRET`: same secret configured for the Render bot's webhook validation.
- `BBS_BOT_REVIEW_WEBHOOK_URL`: optional explicit HTTPS Render `/reviews/webhook` URL. If omitted, the Worker derives `/reviews/webhook` from `BBS_BOT_WEBHOOK_URL`.
- `BBS_AUTHOR_UPDATE_SECRET`: private author dashboard key; use the same value in Vercel and Cloudflare Worker.

The Worker always uses `SOCIAL_WEBHOOK_SECRET` when authenticating its relay request to Render. This must match Render's `SOCIAL_WEBHOOK_SECRET` exactly.

Keep all secrets private. Do not commit secret values.

## Deployment/testing plan
1. Deploy this Worker under a preview/dev URL.
2. Verify review and author-update requests against test Discord channels.
3. Update Vercel website API route destinations to the Worker only after endpoint tests pass.
4. Keep Render online throughout; no Discord Gateway migration is part of this Worker.
5. Roll back by restoring the Vercel API routes to the Render endpoint.

## Important
This scaffold needs Cloudflare account authorization and deployment through Wrangler or the Cloudflare dashboard. It is not deployed by the GitHub commit alone.
