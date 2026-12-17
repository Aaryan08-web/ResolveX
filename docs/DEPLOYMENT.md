# EC2 Deployment Readiness Guide (Ubuntu t3.micro)

> **Status:** Deployment is currently **paused** per project instructions. These artifacts prepare ResolveX for clean deployment when ready.

## Target Environment
- **OS:** Ubuntu 24.04 / 22.04 LTS on AWS EC2 `t3.micro` (1 GB RAM)
- **Runtime:** Node.js 22 LTS
- **Process Manager:** PM2 (`ecosystem.config.cjs`)
- **Reverse Proxy & TLS:** Nginx (`docs/NGINX_EC2_EXAMPLE.conf`) + Let's Encrypt Certbot
- **Database & Auth:** Supabase (PostgreSQL + pgvector + Storage + Google OAuth)
- **AI Model:** BharatGen Param 2 Embedding 1B (`param2-embedding`)

## 1. Production Environment Variables (`.env.local` on EC2)
Ensure all keys from `.env.example` are configured on the server (never committed to Git):
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
- `NEXT_PUBLIC_APP_URL` (e.g. `https://your-domain.example.com`)
- `NEXT_PUBLIC_DEMO_MODE=true`
- `PARAM2_API_KEY` (server-side only)
- `PARAM2_API_URL=https://api-3cf4b59f.bharatgen.com/v1/embeddings`
- `PARAM2_MODEL=param2-embedding`

## 2. Memory-Conscious Build Strategy (`t3.micro` 1 GB RAM)
1. Provision a 2 GB swapfile on Ubuntu before running `npm run build` so Webpack does not OOM on 1 GB RAM:
   ```bash
   sudo fallocate -l 2G /swapfile && sudo chmod 600 /swapfile && sudo mkswap /swapfile && sudo swapon /swapfile
   ```
2. Build with bounded heap:
   ```bash
   npm ci
   NODE_OPTIONS="--max-old-space-size=768" npm run build
   ```
3. Start via PM2:
   ```bash
   pm2 start ecosystem.config.cjs
   pm2 save
   ```

## 3. HTTPS & Google OAuth Production Redirects
- Configure Certbot SSL (`sudo certbot --nginx -d your-domain.example.com`).
- In **Supabase Dashboard → Authentication → URL Configuration**:
  - Set **Site URL** to `https://your-domain.example.com`
  - Add **Redirect URLs**: `https://your-domain.example.com/auth/callback`
- In **Google Cloud Console → OAuth 2.0 Client**:
  - Authorized redirect URI: `https://<project-ref>.supabase.co/auth/v1/callback`

## 4. Verification Checklist
- [ ] `GET https://your-domain.example.com/api/health` returns `200 OK` (`{ "status": "ok", "service": "resolvex-app" }`)
- [ ] `GET https://your-domain.example.com/api/param2/status` returns `configured: true` without exposing `PARAM2_API_KEY`
- [ ] Citizen Google OAuth login redirects to `/auth/callback` and `/onboarding` or `/dashboard`
- [ ] PM2 logs show zero unhandled exceptions (`pm2 logs resolvex-app`)
