# JobFit AI

JobFit AI is a local SaaS prototype for an AI-powered resume analyzer. Users can upload a resume, paste a job description, receive ATS and match scores, review missing keywords, save analysis history, upgrade plans, download PDF reports, and view admin analytics.

## What Is Included

- Responsive landing page, pricing, login, register, dashboard, analysis result, billing, profile, and admin routes
- PDF/DOCX upload validation with a 5 MB limit
- Local deterministic resume analysis engine with structured report output
- Free, Pro, and Agency plan limits
- Simulated subscription upgrades, cancellation, and payment history
- Pro and Agency PDF report download
- Admin dashboard with user, subscription, revenue, usage, plan override, disable user, and logs views
- PostgreSQL schema and environment variable example

## Demo Accounts

```txt
User:
email: demo@jobfit.ai
password: Demo@123

Admin:
email: admin@jobfit.ai
password: Admin@123
```

## Run Locally

Use any recent Node.js runtime:

```bash
node server.js
```

Open:

```txt
http://localhost:4173
```

In this Codex desktop environment, the bundled Node runtime is available at:

```txt
C:\Users\daksh\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin\node.exe
```

## Production Integration Notes

This repo is dependency-free so it can run in the current empty workspace without package installation. For a production Next.js build, replace the local demo services with:

- Auth.js or NextAuth for authentication, email verification, reset tokens, and Google login
- Prisma with PostgreSQL using `database-schema.sql` as the starting schema
- Supabase Storage, S3, or Cloudinary for secure resume storage
- PDF/DOCX extraction with `pdf-parse`, `pdfjs-dist`, `mammoth`, or a server-side parser
- OpenAI, Gemini, or Claude for structured JSON resume analysis
- Stripe or Razorpay checkout, customer portal, and webhooks
- Server-side usage enforcement before each analysis

## AI Response Shape

The production AI service should validate this JSON before saving:

```json
{
  "matchScore": 78,
  "atsScore": 82,
  "missingKeywords": ["Docker", "PostgreSQL", "CI/CD"],
  "strongAreas": ["Strong project section"],
  "weakAreas": ["Experience lacks measurable impact"],
  "suggestions": ["Add measurable outcomes to project bullets"],
  "improvedSummary": "Full-stack developer skilled in React, Node.js, PostgreSQL, and REST API development.",
  "improvedBulletPoints": [
    {
      "original": "Made a website using React.",
      "improved": "Built a responsive React application with reusable components, API integration, and optimized frontend performance."
    }
  ],
  "finalRecommendation": "Needs minor improvements"
}
```

## Files

- `index.html` - application shell
- `styles.css` - responsive SaaS UI system
- `app.js` - routes, local state, auth, analysis, billing, admin, and PDF generation
- `server.js` - dependency-free static server
- `database-schema.sql` - PostgreSQL schema for production
- `.env.example` - environment variable template
- `assets/hero-dashboard.png` - generated landing-page visual asset
