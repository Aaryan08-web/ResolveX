# Deployment Guide (Render / Azure App Service)

## Requirements
- Node.js 20+ (tested on Node 24)
- Build command: `npm install && npm run build`
- Start command: `npm start`

## Environment Variables
Configure `.env.example` variables in your Render or Azure App Service environment settings.
Never expose `PARAM2_API_KEY` or `SUPABASE_SERVICE_ROLE_KEY` as `NEXT_PUBLIC_*` variables.
