# GEO Dashboard

Multi-user web dashboard for Generative Engine Optimization (GEO) — audit websites for AI search visibility, generate client reports, manage prospects, and track LLM citation rates.

**Live:** [https://geo-auto.vercel.app](https://geo-auto.vercel.app) — Frontend (Vercel)  
**API:** [https://geo-auto.onrender.com](https://geo-auto.onrender.com) — Backend (Render)

## Quick Start

### 1. Supabase setup
1. Create a project at [supabase.com](https://supabase.com)
2. Run `supabase/schema.sql` in the SQL Editor
3. Copy your Project URL, Anon Key, Service Role Key, and JWT Secret

### 2. Backend
```bash
cd backend
cp .env.example .env
# Fill in your Supabase credentials and generate an ENCRYPTION_KEY:
# python -c "import secrets; print(secrets.token_hex(32))"
pip install .
uvicorn main:app --reload --port 8000
```

### 3. Frontend
```bash
cd frontend
cp .env.local.example .env.local
# Fill in your Supabase URL and Anon Key, and set NEXT_PUBLIC_API_URL=http://localhost:8000
npm install
npm run dev
```

### 4. Gego (LLM Citation Tracker — optional)
```bash
gego api --port 8989
```

### 5. Open the dashboard
Navigate to [http://localhost:3000](http://localhost:3000)

---

## Features

| Feature | Description |
|---|---|
| **Full GEO Audit** | 6-dimension analysis with composite score |
| **AI Citability** | How likely AI systems cite this page |
| **Technical SEO** | Core Web Vitals, SSR, AI crawler access |
| **E-E-A-T Content** | Experience, Expertise, Authority, Trust |
| **Schema Markup** | Structured data audit + JSON-LD generation |
| **Platform Optimizer** | Google AIO, ChatGPT, Perplexity, Gemini, Bing |
| **AI Crawlers** | robots.txt analysis for 14 AI crawlers |
| **Brand Authority** | Presence across YouTube, Reddit, Wikipedia |
| **llms.txt** | AI content standard analysis + generation |
| **PDF Reports** | Professional client-ready PDF reports |
| **Proposals** | Auto-generated service proposals |
| **Prospects CRM** | Client pipeline management |
| **LLM Tracker** | Citation rates via gego integration |

## Architecture

- **Frontend**: Next.js 14 (App Router) + Tailwind CSS — deployed on [Vercel](https://geo-auto.vercel.app)
- **Backend**: FastAPI (Python) + Anthropic SDK — deployed on [Render](https://geo-auto.onrender.com)
- **Database**: Supabase (PostgreSQL + Auth)
- **Real-time**: Server-Sent Events (SSE) for live progress
- **PDF**: ReportLab
- **LLM Tracker**: gego (Go) at port 8989
