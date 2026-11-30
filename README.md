# PostPulse AI — Production-Grade LinkedIn Social Media Automation & Growth Platform

An autonomous, analytics-driven social media management platform built for software engineers, technical founders, and SaaS teams. It analyzes historical LinkedIn performance, develops a weekly content strategy, generates one high-impact post per day (7 posts/week across AI/LLMs, Full Stack, and Cybersecurity), schedules drops, enforces a strict human-in-the-loop weekly approval gate, and publishes approved content through LinkedIn's official REST API.

---

## 🏗️ Architecture & Tech Stack

| Layer | Technology | Purpose |
|---|---|---|
| **Frontend** | React 19 + TypeScript + Vite | Interactive, type-safe SaaS user interface |
| **Styling** | Tailwind CSS v4 + shadcn/ui | Clean, modern design tokens, accessible components |
| **State Management** | Zustand | Global reactive store, optimistic updates, offline resiliency |
| **Data Visualization**| Recharts | Feed impressions trends, format engagement comparisons |
| **Backend** | Node.js + Express.js + TypeScript | RESTful API, rate-limiting, error boundaries, auth middleware |
| **Database** | MongoDB + Mongoose | Tenant-isolated schemas, compound indexes, audit logs |
| **Task Queue** | BullMQ + Redis | Timezone-aware scheduling (`Asia/Kolkata`), idempotency, retries |
| **AI Providers** | Gemini, Groq, OpenRouter | Multi-provider abstraction with automatic fallback |
| **LinkedIn Integration**| Official LinkedIn OAuth 2.0 & Posts API | Compliant publishing (`w_member_social`), zero scraping |
| **Authentication** | Clerk-ready + Tenant Isolation | SaaS-ready multi-user, multi-workspace architecture |

---

## 🌟 Core Modules

### 1. Weekly Content Planner & Strict Approval Gate
- **Initial Content Strategy**: 7 posts per week:
  - 🧠 **3 Posts**: AI and LLMs (Architectural patterns, RAG pipelines, evaluations)
  - 💻 **2 Posts**: Full Stack Development (Database indexes, latency teardowns, monolith vs microservices)
  - 🛡️ **2 Posts**: Cybersecurity (Supply-chain security, web security, incident post-mortems)
- **Strict Approval Rule**: Only approved posts enter the BullMQ publishing queue. Rejected or unreviewed drafts are never queued or published.
- **One-Click Weekly Approval**: Approve all 7 generated posts in a single click, or review, edit, reject with feedback, and reschedule individually.

### 2. Official LinkedIn Integration (No Scraping)
- Complies strictly with LinkedIn Developer Policies.
- **Scopes**: `openid`, `profile`, `email`, `w_member_social`.
- **Idempotency Guard**: Every post submission includes an `X-RestLi-Idempotency-Key` header and local database audit checks to prevent duplicate posts.
- **Graceful Capability Detection**: Handles missing or enterprise-restricted scopes (e.g. member analytics) cleanly without fabricating fake zero values.

### 3. Smart Scheduler & Publishing Worker (BullMQ + Redis)
- Timezone-aware scheduling configured for `Asia/Kolkata` (default: 09:30 AM).
- Persistent queue with exponential backoff retries and failure audit logs.
- Automatic in-memory scheduler fallback for offline local development when Redis is not running.

### 4. AI Multi-Provider Intelligence
- Unified abstraction supporting **Google Gemini**, **Groq (Llama 3.3)**, and **OpenRouter (Claude 3.5 Sonnet)**.
- Anti-slop constraints: eliminates generic motivational quotes, fake personal stories, or vague fluff in favor of concrete engineering blueprints and discussion-generating questions.

### 5. Analytics & Statistical Learning Loop
- Backend-computed engagement rate: `(reactions + comments + reposts + clicks) / impressions * 100`.
- Explains top-performing hooks, scannability patterns, and optimal posting times.
- Feeds winning patterns directly into next week's AI planner.

---

## 🚀 Getting Started

### 1. Clone & Install Dependencies

```bash
# Clone the repository
git clone https://github.com/your-username/Social_media_handler.git
cd Social_media_handler

# Install Backend dependencies
cd backend
npm install

# Install Frontend dependencies
cd ../frontend
npm install
```

### 2. Configure Environment Variables

Edit `backend/.env` (see `backend/.env.example`):

```env
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:5173

# Database & Queue
MONGODB_URI=mongodb://localhost:27017/postpulse
REDIS_URL=redis://localhost:6379

# LinkedIn OAuth 2.0 Credentials (from https://www.linkedin.com/developers)
LINKEDIN_CLIENT_ID=your_linkedin_client_id
LINKEDIN_CLIENT_SECRET=your_linkedin_client_secret
LINKEDIN_REDIRECT_URI=http://localhost:5000/api/linkedin/callback

# AI Provider API Keys
GEMINI_API_KEY=your_gemini_api_key
GROQ_API_KEY=your_groq_api_key
OPENROUTER_API_KEY=your_openrouter_api_key
DEFAULT_AI_PROVIDER=gemini

# Default Automation
DEFAULT_TIMEZONE=Asia/Kolkata
DEFAULT_POSTING_TIME=09:30
```

### 3. LinkedIn Developer Portal Setup

1. Go to the [LinkedIn Developer Portal](https://www.linkedin.com/developers) and click **Create App**.
2. Under the **Products** tab, request:
   - **Sign In with LinkedIn using OpenID Connect** (grants `openid`, `profile`, `email`)
   - **Share on LinkedIn** (grants `w_member_social`)
3. Under the **Auth** tab, add your Authorized Redirect URL:
   ```
   http://localhost:5000/api/linkedin/callback
   ```
4. Copy your **Client ID** and **Client Secret** into `backend/.env`.

---

## 💻 Running the Application

### Start the Backend Server:
```bash
cd backend
npm run dev
# Starts server at http://localhost:5000
```

### Start the Frontend Dev Server:
```bash
cd frontend
npm run dev
# Starts UI at http://localhost:5173
```

### Run Architecture Tests:
```bash
cd backend
npm test
# Runs Vitest unit & integration test suite
```

---

## 🚢 Production Deployment

- **Frontend**: Deploy `frontend/` to **Vercel** or **Cloudflare Pages** (Build command: `npm run build`, Output directory: `dist`). Set `VITE_API_BASE=https://your-backend.onrender.com/api`.
- **Backend**: Deploy `backend/` as a Web Service on **Render** or **Railway**. Set environment variables from `backend/.env.example`.
- **Database**: Use a free managed cluster on **MongoDB Atlas**.
- **Redis**: Use a free Redis instance on **Upstash Redis** or **Redis Cloud**.

---

## 🔒 Security & Privacy Notice
* All sensitive LinkedIn OAuth access tokens are managed strictly on the backend and are never exposed to frontend code.
* Idempotency keys protect against double-posting during transient network retries.
* Strict tenant isolation binds every user, post, and schedule to a specific `workspaceId`.
