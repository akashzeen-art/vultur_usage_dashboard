# Vultr Usage & Cost Dashboard

React dashboard that shows your Vultr instances, month-to-date charges, pending billing line items, and account bandwidth usage.

## Setup

1. Create an API key in the [Vultr API settings](https://my.vultr.com/settings/#settingsapi). Enable at least **billing** and **subscriptions** (or equivalent read) ACLs.

2. Copy the env file and add your key:

```bash
copy .env.example .env
```

Edit `.env`:

```
VULTR_API_KEY=your_vultr_api_key_here
PORT=3001
```

3. Install and run:

```bash
npm install
npm run dev
```

- Frontend: http://localhost:5173
- API proxy: http://localhost:3001

The API key stays on the local Express server and is never sent to the browser.

## What you get

- Pending charges and account balance
- Per-instance month-to-date charges (same figures as the Vultr console)
- Cost by region and by product
- Searchable instance table (name, IP, region, plan, status)
- Bandwidth usage (current / projected / previous month)
- Full pending charge line items

## Deploy on Vercel

1. Import the GitHub repo in Vercel.
2. **Settings → Environment Variables** add:
   - `VULTR_API_KEY` = your Vultr API key (Production + Preview)
3. Redeploy.
4. In Vultr **API Access → Access Control List**, enable **Any IPv4** (Vercel outbound IPs change).

Local `.env` is never uploaded. The `/api/overview` serverless function keeps the key on the server.

## Notes

Pending charges and daily bandwidth come from the Vultr API after your key is configured.
