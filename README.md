# NLWC Ikorodu

The website of The New & Living Way Church, Ikorodu ([ikorodu.nlwc.church](https://ikorodu.nlwc.church)): church media, live services, community features and the admin area that runs them. Built with Next.js 16 (App Router + Turbopack).

The Android and iPhone app lives in [mobile/](./mobile/README.md) and reuses this site's API and some of its code.

**Last updated:** December 17, 2026

## ✨ Features

### 🎥 Media Gallery

- Auto-scrolling media gallery from Google Sheets
- Beautiful grid layouts with smooth animations
- Masonry grid and tabbed gallery views
- Responsive design for all devices

### 📖 WordPress Integration

- **Sunday Message Transcripts**: 140+ full written transcripts with search, pagination, and adjacent navigation
- **Sunday School Manuals**: 111+ study materials with series filtering and theme-based organization
- Real-time sync with WordPress backend via headless CMS
- Advanced search with 300ms debounce and URL-synced filters; arriving from a search highlights the matches on the detail page
- Beautiful card-based UI with reading progress bars
- Back-to-list navigation preserving pagination state via `sessionStorage`
- **Transcript categories are open-ended** — any child of the WordPress "Transcripts" category counts, and admins can create new ones from the transcript form (they appear in wp-admin, the public filter tabs, listings and the sitemap automatically)
- **Sermon ↔ transcript matching** on the sermons and audio pages pairs by title _and_ preached date, so repeated titles ("Bible Study", "Opening Charge") and sibling titles in a series don't share one transcript
- **Import from Word** — Sunday School manuals can be created from a `.docx` (converted in the browser; the title is taken from the `TOPIC:` line)
- **Link previews** — manuals share with their card image (generated for manuals without one, AI-upscaled when the WordPress image is small); transcripts share with a dedicated labelled card

### 🧠 Bible Knowledge Quiz

- Multiple-choice quiz with configurable question count (no time limit; one point per correct answer)
- Username-based session tracking (no account required)
- **Progress recovery** — set a security question to restore your username and score on a new device or after clearing your browser (self-change limited to once / 30 days). A player with no question set (or who forgot the answer) is not stuck: an admin issues a single-use recovery code or link from `/admin/quiz`
- Real-time scoring with leaderboard (powered by Supabase)
- Admin dashboard for question management (CRUD)
- CSV/JSON import/export for bulk question management
- Failed question review with correct answers overlay, and celebrations for streaks, mastery and reaching first place
- Scripture-based recommendations after each session

### 🙏 Testimonies

- Public testimony submission form (always saved, even if the bot check fails)
- Church notification email plus a thank-you auto-reply to the sender — the auto-reply only after a Cloudflare Turnstile check passes, and it never echoes the submitted text (so the form can't be used to spam third parties)
- Admin moderation and approval workflow
- Display of approved testimonies with pagination
- Firebase Firestore backend for testimony storage (field and size rules enforced in `firestore.rules`)

### 🎵 Live Streaming & Audio

- Live audio streaming integration with schedule countdown
- Audio sermon browser with search, filters, and pagination
- Resume-from-where-you-left-off prompt (media progress tracking via `localStorage`)
- One audio player for the whole site (`GlobalAudioProvider`): playback continues while browsing, with a full-screen player on phones
- Optional **service reminders** by web push about 30 minutes before each service
- **Live community chat** during services (Firestore, real time) — shows the current service's newest 200 messages; only the chat column scrolls; messages older than 7 days are deleted by a nightly job
- **Service times are Lagos time (WAT)** everywhere — live status, chat window, countdowns — whatever the viewer's time zone
- **Schedule is managed in Admin → Settings → Schedule** — the site uses only what's set there (no hardcoded fallback). Monthly special services (Sithrah + prep prayers, Season of the Spirit) can be added automatically by a scheduled job, switchable on the Schedule page

### 📬 Contact

- Contact form with Zod validation and Cloudflare Turnstile. Each message is emailed to `CHURCH_EMAIL_ADDRESS`, and replying to that email answers the sender. If it can't be sent, the form says so. WhatsApp also opens with the message filled in. Messages aren't stored on the site
- Contact details on the pages are decoded in the browser to make scraping harder

### 🎪 Festival of Jesus' Reign (`/festival-of-jesus-reign`)

- Event page with attendance and free-bus registration, saved to the team's Google Sheet (`FESTIVAL_SHEET_ID`)
- Registration closes by itself when the event ends (dates are in `eventInfo.ts`)

### 📣 Site pop-ups

- Announcements plus the built-in fellowship, devotional and first-time-visitor pop-ups, managed in Admin → Settings → Pop-ups: wording, pages, timing, frequency and dates

### 🏠 House Fellowship

- Fellowship centers managed in Admin → Fellowship
- "Find a center near me" prompt using the visitor's location (precise GPS where available)
- Center coordinates fill in automatically from the center's Google Maps link, with a warning when typed coordinates disagree with the link

### 🌐 Accessibility & Internationalization

- Google Translate widget for multilingual access
- Service Worker with offline fallback page
- Online/offline status detection
- WhatsApp floating button for instant communication
- Scroll-to-top button

### 🎨 Design

- Church orange on paper and ink tones, with a display font for headings
- Framer Motion animations that respect the visitor's reduced-motion setting
- Light theme on the public site; the admin area has light, dark and system modes
- Responsive, mobile-first layouts
- Custom dialog system and toast notifications (Sonner)
- Reading progress bar on long-form content
- Scripture tooltips: an in-app KJV tooltip (`ScriptureProvider`) on transcripts, manuals, the About beliefs and the Salvation page; Logos RefTagger elsewhere, loaded only on content pages (not admin)

## 🚀 Tech Stack

- **Framework**: Next.js 16 (App Router + Turbopack)
- **Language**: TypeScript 5.9
- **Styling**: Tailwind CSS 4 + `tailwindcss-animate`
- **Animations**: Framer Motion (lazy-loaded engine via `LazyMotion` — see `MotionProvider`)
- **Data Fetching**: React Query (TanStack Query v5)
- **Backend / CMS**: WordPress REST API (headless) + Google Sheets API
- **Database**: Supabase (quiz sessions, categories, leaderboard) + Firebase Firestore (quiz questions, testimonies, schedule, fellowship, live chat, devotionals, pop-ups, audit log), using Firebase 13 and Firebase Admin 14
- **Auth**: Firebase Authentication — admin routes verify the Firebase ID token (`Authorization: Bearer <token>`), and only accounts carrying the `admin: true` custom claim pass
- **Rate limiting**: Upstash Redis (shared across server instances) with an in-memory fallback
- **Hosting**: Netlify and Vercel. The live site alternates between them, so every change must work on both
- **Scheduled jobs**: GitHub Actions (see [Scheduled Jobs](#-scheduled-jobs))
- **CI**: GitHub Actions — lint, type-check, tests and a production build (see [Development checks](#-development-checks))
- **Word import**: mammoth (`.docx` → HTML, in the browser)
- **Forms**: React Hook Form + Zod validation
- **Email**: Nodemailer 10 (SMTP via One.com)
- **UI Components**: Radix UI primitives + shadcn/ui + Lucide React icons
- **Bot Protection**: Cloudflare Turnstile
- **Media**: Amazon S3 (sermon audio and devotional PDFs) + Cloudinary (images, and devotional PDFs uploaded before the move to S3)
- **PWA**: Service Worker with offline fallback

## 📂 Project Structure

The main folders, not every file:

```
firestore.rules                 # Firestore security rules (publish via Firebase Console)
netlify.toml                    # Netlify settings kept in the repo
.github/workflows/              # CI, scheduled jobs, service reminders, site health check
.githooks/                      # Pre-commit lint
mobile/                         # Android/iPhone app (Expo), with its own README
scripts/                        # Admin access, health check, push keys, one-off migrations
supabase/migrations/            # Quiz database schema
wordpress/mu-plugins/           # Plugins that run on the WordPress server
src/
├── app/                        # Pages and API routes (App Router)
│   ├── [slug]/, messages/      # Redirects from old WordPress links
│   ├── sermons/                # Sermon list, [slug], audio/[id] and quiz/
│   ├── festival-of-jesus-reign/ # Festival page and registration form
│   ├── ...                     # One folder per public page (see Site Navigation)
│   ├── admin/                  # Admin area (Firebase sign-in)
│   │   ├── page.tsx            # Dashboard
│   │   ├── content/            # Sermons, transcripts, manuals
│   │   ├── devotionals/, fellowship/, quiz/, testimonies/
│   │   └── settings/           # schedule/, popups/, audit-log/
│   └── api/
│       ├── admin/              # Audit log
│       ├── audio-sermons/      # Audio sermons and their filters
│       ├── autoscroll-gallery/, sheet/ # Gallery data from Google Sheets
│       ├── bible/, scripture/  # Bible search, verse lookup for tooltips
│       ├── contact/            # Emails contact messages to the church
│       ├── cron/               # Scheduled jobs (see Scheduled Jobs)
│       ├── devotionals/        # Upload, delete, latest and PDF
│       ├── fellowship/         # Centers and the Maps-link resolver
│       ├── festival-registration/ # Festival sign-ups to Google Sheets
│       ├── health/             # Integration checks (npm run health)
│       ├── popups/             # Site pop-ups
│       ├── push/               # Reminder subscriptions
│       ├── quiz/               # Quiz engine, recovery and admin
│       ├── revalidate/         # WordPress webhook that refreshes pages
│       ├── schedule/           # Service schedule
│       ├── manuals/, sermons/, testimonies/, transcripts/
│       ├── video-messages/, video-stream/ # Videos and the live stream link
│       └── wp/                 # Publish, update, upload, categories, speakers
├── components/
│   ├── admin/                  # Content editor, dashboard charts, schedule, pop-ups
│   ├── landing/, about/, contact/, devotionals/, live/  # Page sections
│   ├── media/                  # Sermon, transcript, manual and video lists; players
│   ├── popups/                 # Site pop-ups
│   ├── providers/              # Global audio player, animations, scripture tooltips
│   ├── quiz/                   # Quiz screens; admin/ holds the admin tabs
│   ├── shared/                 # Dialogs, search box, date picker, page header...
│   └── ui/                     # shadcn/ui primitives
├── data/                       # Static data (team, fallback centers, event types)
├── hooks/                      # Data hooks, useVideoPlayer, useMediaQuery, useHydrated...
├── lib/                        # Services and helpers; *.server.ts is server-only
│   ├── wordpress/              # WordPress client (transcripts, manuals, categories)
│   ├── wpConfig.ts             # WordPress address
│   ├── auth.ts, authClient.ts  # Admin checks (server), authFetch (browser)
│   └── ...
├── services/                   # WordPress publishing, share-image upscaling
├── types/
├── utils/
└── __tests__/                  # Vitest tests
```

## 📄 Pages & Content Layout

### 🏠 Home Page (`/`)

The landing page is the main entry point featuring:

- **Hero Section** - Eye-catching banner with church imagery and welcome message
- **Welcome Section** - Warm greeting introducing visitors to the churches mission
- **God Wants You** - Headline with clear call-to-action for spiritual engagement
- **Our Journey** - Three-pillar faith statement highlighting Faith, Hope, and Charity
- **Service Times** - Schedule of weekly meetings and congregation gatherings
- **Media Hub** - Quick access to audio sermons, video messages, transcripts, and manuals
- **Gallery Preview** - Showcase of recent church events and worship experiences
- **Site pop-ups** - Whichever are switched on in the admin

### 📖 About Page (`/about`)

Comprehensive church information including:

- **Our Story** - Church history and background
- **Leadership Grid** - Meet the pastors and church leaders
- **Beliefs Accordion** - Theological principles and core beliefs
- **Upcoming Events** - Calendar of special services and events
- **Call-to-Action** - Invitation to join the community

### 🎵 Media Center Pages

#### Media Hub (`/media`)

Central hub linking to all media content types:

- Quick-access cards to Sermons, Transcripts, Manuals, Devotionals, and Video Messages
- Unified entry point for all church media

#### Audio Messages (`/sermons`)

Browse and listen to sermon recordings:

- Responsive audio player with play controls
- Search by title or speaker; filter by speaker, series or year; sort by date
- Shareable links: search, filters and page number are kept in the URL
- Download capability for offline listening
- Pagination for browsing large sermon libraries
- Metadata display (date, speaker, duration)

#### Message Transcripts (`/transcripts` → `/transcripts/[slug]`)

Read full written transcripts of sermons:

- **140+ Sunday Message Transcripts** from WordPress
- Search functionality with 300ms debounce
- Category filter pills (Sunday Messages, Bible Study, Other Meetings, etc.)
- Pagination (9 transcripts per page) with URL-synced state
- Individual transcript pages with rich content rendering
- Previous/Next transcript navigation
- Back-to-list button preserving pagination state
- Share buttons (Web Share API)
- Search highlight banner with keyword highlighting
- Clean, readable typography optimized for long-form reading

#### Sunday School Manuals (`/manuals` → `/manuals/[slug]`)

Access to study materials and teaching resources:

- **111+ Teaching Manuals** synced from WordPress
- Browse by series/theme filter or search by topic
- Card-based layout with auto-generated thumbnails
- Individual manual pages with reading progress bar and estimated read time
- Previous/Next manual navigation
- Back-to-list button preserving pagination state
- Share functionality

#### Daily Devotionals (`/devotionals`)

Archive of daily devotional materials:

- Browse past devotional content
- Read or download devotional materials
- Archive view with date organization
- Searchable devotional archive
- Responsive grid layout for browsing

#### Video Messages (`/video-messages`)

Watch curated video content and teachings

### 📷 Gallery Page (`/gallery`)

Church event photo gallery:

- **Auto-Scrolling Gallery** - Automatically rotating featured images
- **Tabbed Interface** - Navigate images organized by event/date
- **Responsive Masonry Layout** - Beautiful grid that adapts to screen size
- **Images from Google Sheets** - Dynamically pulled from connected data source
- **High-Performance Loading** - Optimized image delivery
- **Error Handling** - Retry mechanism if data fetch fails

### 🤝 Fellowship Page (`/fellowship`)

Directory of house fellowship centers:

- **Center Locations** - Addresses and contact information
- **Leadership Details** - Names and contacts of center leaders
- **Meeting Times** - Schedule for fellowship meetings
- **Service Leaders** - Information about who leads each center
- **Map Integration** - Visual location reference
- **Navigation Links** - Easy connection to center leaders
- **Admin-managed** - Centers live in Firestore (`fellowship_centers`) and are edited at `/admin/fellowship`; the page and the "find a center near me" prompt read them from `GET /api/fellowship`, with the former static list (`src/data/centers.ts`) as the instant fallback. The static list is seeded into Firestore automatically the first time the API finds the collection empty.

### 🎙️ Live Pages

#### Listen Live (`/listen-live`)

Real-time audio streaming platform:

- **Live Audio Player** - Stream current services
- **Service Countdown** - Timer showing time until next service
- **Sermon Archive** - Recent and past messages available
- **Download Options** - Save sermons for offline listening
- **Now Playing** - Display current/upcoming service information
- **Responsive Controls** - Works on mobile and desktop

#### Video Live (`/live`)

Video streaming for worship services (when available)

### 🙏 Testimonies Page (`/testimonies`)

Community testimony sharing platform:

- **Submit Testimonies** — Public form for members to share their stories
- **Admin Moderation** — Testimonies require approval before display (`/admin/testimonies`)
- **Approved Display** — Published testimonies shown in a card layout
- Firebase Firestore backend for storage

### 🧠 Bible Quiz (`/sermons/quiz`)

Interactive quiz system for Bible knowledge:

- **Quiz Launcher** — Choose question count and enter username
- **Questions** — Multiple choice, no time limit (the time taken is recorded for the stats)
- **Scoring** — One point per correct answer
- **Leaderboard** — Top scores tracked in Supabase
- **Failed Question Review** — See correct answers after session
- **Scripture Recommendations** — Bible passages suggested based on weak areas
- **Progress Recovery** — Players set a security question to restore their username + score on another device; admins can reset a locked-out player's question from the Players tab
- **Performance by Category** — Per-category accuracy shown as animated progress rings on the Stats tab
- **Admin Panel** (`/admin/quiz`) — Add, edit, delete questions; CSV/JSON bulk import/export

### 👋 Welcome Page (`/welcome`)

New visitor landing page with church information and next steps

### 📴 Offline Page (`/offline`)

Offline fallback rendered by the Service Worker when the user has no connectivity

### 📬 Contact Page (`/contact`)

Church communication hub:

- **Contact Form** - Emailed to the church (see [Contact](#-contact))
- **Location Map** - Embedded Google Maps showing church location
- **Contact Information** - Phone numbers and email addresses
- **Social Media Links** - Connect on various platforms
- **Service Information** - Display service times and locations
- **Two-Column Layout** - Form on left, contact info on right

### ❤️ Give Page (`/give`)

Donations and giving platform:

- **Giving options** - Tithes & offerings, the church project and welfare
- **Bank account details** - With a copy button for each account
- **Why giving matters** - Short notes on what it supports

There is no online payment: giving is by bank transfer.

### 🙏 Salvation Page (`/salvation`)

Spiritual guidance page:

- Gospel message and salvation information
- Resources for new believers
- Step-by-step guide to salvation
- Call-to-action for spiritual commitments

### 📱 Admin Dashboard (`/admin`)

Management interface (restricted access via Firebase Authentication — admin API calls carry the signed-in user's Firebase ID token as a Bearer token):

- **Dashboard** (`/admin`) — Overview with links to every admin area
- **Church Content** (`/admin/content`) — Publish and edit WordPress sermons, transcripts, and manuals: rich-text editor (paste-cleaning of external fonts), media uploads, future-date scheduling, and live search across content
- **Quiz Management** (`/admin/quiz`) — CRUD for quiz questions and categories, CSV/JSON import/export, player stats
- **Devotional Management** (`/admin/devotionals`) — Upload, edit, and delete daily devotionals
- **House Fellowship** (`/admin/fellowship`) — Firestore-backed CRUD for the fellowship centers shown on `/fellowship` (seeded from the former static list on first load). Latitude/longitude fill in from the center's Google Maps link, and opening a center warns if its saved coordinates are more than 200 m from the place in its link
- **Settings** (`/admin/settings`) — Service schedule (`/admin/settings/schedule`: recurring services, special events, and the "Auto-add monthly special services" switch — this page is the only source the live pages, countdowns and Upcoming Gatherings use), site pop-ups (`/admin/settings/popups`) and the audit log (`/admin/settings/audit-log`)
- **Testimony Moderation** (`/admin/testimonies`) — Approve or reject submitted testimonies
- Session timeout with automatic logout

### 🚫 404 Page

Custom not-found page with helpful navigation back to main content

## 🛠️ Getting Started

### Prerequisites

- Node.js 22+ (required by Firebase Admin 14). Netlify and Vercel must be set to 22 or newer too
- npm (the repo's lockfile is `package-lock.json`)

### Installation

1. Clone the repository:

```bash
git clone <repository-url>
cd nlwc-ikd
```

2. Install dependencies:

```bash
npm install
```

3. Set up environment variables:
   Copy `.env.example` to `.env.local` and fill it in (`.env.example` lists every variable the app reads, grouped and commented). The main ones:

```env
# 🌐 Site & WordPress
NEXT_PUBLIC_SITE_URL=https://ikorodu.nlwc.church
NEXT_PUBLIC_WORDPRESS_URL=https://ikdadmin.nlwc.church
WP_APPLICATION_USER=wordpress_user          # WordPress Application Password login,
WP_APPLICATION_PASSWORD=application_password # used for publishing and admin reads

# 🔗 Secrets for incoming calls (send as "Authorization: Bearer <secret>")
WEBHOOK_SECRET=your_webhook_secret   # WordPress → /api/revalidate
CRON_SECRET=your_cron_secret         # GitHub Actions → /api/cron/* and /api/health (refused without it)

# 📺 Live stream status (optional). YouTube Data API v3 key (Google Cloud →
# APIs & Services → enable "YouTube Data API v3" → Credentials → API key).
# Lets the site and app stay live while the stream in the video_stream sheet
# is still on air (works for unlisted videos), and end as soon as it ends.
# Unset = schedule plus a 45-minute grace period.
YOUTUBE_API_KEY=your_youtube_api_key

# 🎧 Sermon audio CDN (optional). The MP3s are on S3 in Ohio (us-east-2);
# a CDN in front serves listeners from a nearby edge (Lagos, Johannesburg,
# Europe). Set this to the CDN's https origin and the site and app stream
# sermons from it; WordPress keeps the S3 links, so unset = straight from S3.
# Setup: AWS CloudFront → Create distribution → Origin: the nlwc-ikorodu
# bucket; Viewer protocol: Redirect HTTP to HTTPS; Cache policy:
# CachingOptimized; Response headers policy: SimpleCORS; Price class: "Use
# all edge locations" (includes Lagos). Copy the distribution domain here.
# NEXT_PUBLIC_AUDIO_CDN_URL=https://dxxxxxxxxxxxxx.cloudfront.net

# 📄 Daily devotional PDFs: S3 (nlwc-ikorodu/Daily_Devotionals/). Key of an
# IAM user allowed s3:PutObject/GetObject/DeleteObject (+ PutObjectAcl) on
# Daily_Devotionals/*. The bucket's region has its own setting.
# Not AWS_ACCESS_KEY_ID etc.: Netlify reserves the AWS_* names.
S3_ACCESS_KEY_ID=your_access_key_id
S3_SECRET_ACCESS_KEY=your_secret_access_key
# S3_REGION=us-east-2   # default
# S3_BUCKET=nlwc-ikorodu # default

# 🔔 Service reminders (optional): web push ~30 min before each service.
# Generate once with `node scripts/generate-vapid-keys.mjs`. Sent by the
# GitHub Actions workflow .github/workflows/service-reminders.yml (every 10
# min), which needs the repo secret CRON_SECRET. Unset = no reminder button.
NEXT_PUBLIC_VAPID_PUBLIC_KEY=your_vapid_public_key
VAPID_PRIVATE_KEY=your_vapid_private_key
# VAPID_SUBJECT=mailto:you@example.org   # defaults to CHURCH_EMAIL_ADDRESS

# 📊 Google Sheets API (gallery, video messages, live stream link)
GOOGLE_SHEETS_ID=your_spreadsheet_id
GOOGLE_SHEETS_NAME=church_gallery   # optional; gallery tab name (default shown)
GOOGLE_TYPE=service_account
GOOGLE_PROJECT_ID=your_project_id
GOOGLE_CLIENT_EMAIL=your_service_account_email
GOOGLE_PRIVATE_KEY=your_private_key

# 🎪 Festival registrations: the sheet the team's Google Form saves to. Its
# owner must share it, as Editor, with GOOGLE_CLIENT_EMAIL.
FESTIVAL_SHEET_ID=your_festival_spreadsheet_id

# ☁️ Cloudinary (share images, devotional PDFs uploaded before S3)
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=your_cloud_name

# 🔥 Firebase (client)
NEXT_PUBLIC_FIREBASE_API_KEY=your_api_key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_auth_domain
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_storage_bucket
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id
NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID=your_measurement_id

# 🔥 Firebase Admin (server)
FIREBASE_ADMIN_PROJECT_ID=your_project_id
FIREBASE_ADMIN_CLIENT_EMAIL=your_admin_email
FIREBASE_ADMIN_PRIVATE_KEY=your_admin_private_key

# 🗄️ Supabase (quiz)
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
QUIZ_SECURITY_PEPPER=random_secret   # hashes quiz security answers; same value on both hosts,
                                     # never change it (unset = WEBHOOK_SECRET is used)

# 📧 Church email (SMTP, one.com)
CHURCH_EMAIL_ADDRESS=your_email@church.com
CHURCH_EMAIL_PASSWORD=your_email_password
SMTP_HOST=send.one.com
SMTP_PORT=465
TESTIMONY_NOTIFY_EMAILS=a@church.com,b@church.com  # optional; defaults to CHURCH_EMAIL_ADDRESS

# 🤖 Cloudflare Turnstile (contact + testimony bot check; both halves from the SAME widget)
NEXT_PUBLIC_TURNSTILE_SITE_KEY=your_site_key
TURNSTILE_SECRET_KEY=your_secret_key  # without it the server skips the check

# 🚦 Shared rate limiting (optional — Upstash Redis)
# Either pair works; Vercel's Upstash integration sets the KV_* pair.
UPSTASH_REDIS_REST_URL=https://your-db.upstash.io
UPSTASH_REDIS_REST_TOKEN=your_token
# KV_REST_API_URL=…
# KV_REST_API_TOKEN=…

# 📖 Bible search (API.Bible)
BIBLE_API_KEY=your_api_bible_key
BIBLE_API_BIBLE_ID=your_bible_id
BIBLE_API_BASE=https://rest.api.bible   # optional; this is the default

# 🎥 Live stream & misc
NEXT_PUBLIC_YOUTUBE_CHANNEL_ID=your_channel_id   # fallback when the sheet has no stream link
NEXT_PUBLIC_WAYSTREAM_EMBED_URL=your_waystream_embed_url
```

**Security Notes:**

- Generate secrets (`WEBHOOK_SECRET`, `CRON_SECRET`, `QUIZ_SECURITY_PEPPER`) with: `openssl rand -base64 32`
- Never commit `.env.local` to git (already in `.gitignore`)
- In production, set the same values on **both** Netlify and Vercel (each has an Environment variables page in the project's settings), then redeploy — `NEXT_PUBLIC_*` values are baked in at build time

4. Run the development server (uses Turbopack for fast refresh):

```bash
npm run dev
```

5. Open [http://localhost:3000](http://localhost:3000) in your browser.

### Available Scripts

| Command                | Description                                                                                 |
| ---------------------- | ------------------------------------------------------------------------------------------- |
| `npm run dev`          | Start the dev server                                                                        |
| `npm run build`        | Production build                                                                            |
| `npm start`            | Serve the production build                                                                  |
| `npm run lint`         | Run ESLint                                                                                  |
| `npm run lint:ci`      | ESLint as CI runs it, with the warning limit                                                |
| `npm run typecheck`    | Type-check with `tsc --noEmit`                                                              |
| `npm test`             | Run the Vitest suite once                                                                   |
| `npm run test:watch`   | Run Vitest in watch mode                                                                    |
| `npm run format`       | Format everything with Prettier (`format:check` only checks)                                |
| `npm run health`       | Check the live site's integrations; add `-- <url>` for another address. Needs `CRON_SECRET` |
| `npm run check:server` | Check that every built API route loads as it does on Vercel                                 |

See [Development checks](#-development-checks) for what CI enforces.

## 🔒 Security Implementation

The app has been hardened with comprehensive security measures:

- **Authentication**: admin API routes require a Firebase ID token (`Authorization: Bearer <token>`), and the account must carry the `admin: true` custom claim
- **Rate Limiting**: per-IP sliding windows (100 req/min public, 1000 req/min authenticated, 10 req/min sensitive). With Upstash configured the counts are shared by every server instance; without it each instance counts on its own. Dynamic routes charge one shared counter (e.g. all `/api/scripture/*` lookups)
- **Input Validation**: Zod schema validation on all forms and API inputs
- **Database rules**: `firestore.rules` restricts what browsers may write — e.g. chat messages and testimonies must have exactly the expected fields, sizes and a current timestamp
- **Content Security Policy**: Strict CSP headers with allowlisted domains for scripts, frames, and connections
- **Error Handling**: Graceful error boundaries with user-friendly messages at both route and global levels
- **Bot Protection**: Cloudflare Turnstile on the contact and testimony forms
- **Email safety**: user input is HTML-escaped in emails; testimony auto-replies don't echo submitted text
- **Scheduled jobs**: `/api/cron/*` only run with the `CRON_SECRET` bearer token (compared in constant time)
- **TLS/SSL**: Strict certificate validation in production
- **Contact Obfuscation**: Email and phone numbers on the pages are filled in by the browser. This only deters simple scrapers, as both also appear in the search-engine data in `layout.tsx`

### Setup that lives outside the code

These are configured in dashboards, not in the repo:

1. **Publish `firestore.rules`** — there is no Firebase deploy config in the repo. Firebase Console → Firestore → **Rules**: paste the file, test in the **Rules Playground**, then Publish.
2. **Grant admin access** — an account is an administrator only with the `admin: true` custom claim, checked by the API, `firestore.rules` and the admin login. Manage it with `npx jiti scripts/admin-claims.ts --list | --grant <email…> | --revoke <email…>` (reads Firebase Admin credentials from `.env.local`). A change applies when the person next signs in. Accounts created through the public API key get no access.
3. **Turnstile hostnames** — Cloudflare → Turnstile → your widget → **Hostnames**: include `ikorodu.nlwc.church` (and `localhost` for local testing).
4. **Upstash (optional)** — an Upstash Redis database for shared rate limits; set its URL and token on both hosts.
5. **`CRON_SECRET`** — the same value on both hosts and as a GitHub Actions secret, required for the scheduled jobs below.
6. **`AUTO_MERGE_DEPS`** — see [Dependency updates](#dependency-updates).

## 📝 WordPress Integration

The app integrates with WordPress at `https://ikdadmin.nlwc.church` as a headless CMS:

- **140+ Sunday Message Transcripts** with search, category filtering, and pagination
- **111+ Sunday School Manuals** with series/theme filtering
- **Adjacent navigation** — Previous/Next links on each detail page
- **ISR + on-demand revalidation** — Pages cached server-side and revalidated instantly when content changes: WordPress fires a typed webhook (`POST /api/revalidate?type=transcript|manual|sermon`) on publish/update via the `nlwc-nextjs-revalidate` mu-plugin, so changes appear within seconds without polling. Time-based revalidation remains as a fallback.
- **Sermon taxonomy from the admin** — "＋ New minister" / "＋ New series" in the Church Content forms write straight to the Series Engine tables via `POST /wp-json/nlwc/v1/sermons/speakers|series` (`nlwc-sermons-api.php` v1.6.0+; the copy in `wordpress/mu-plugins/` is still 1.5.0, so don't upload it over a newer one), so entries added here appear in wp-admin → Series Engine as if added there.
- **Smart caching** — React Query client-side + Next.js server-side
- **URL-synced state** — Page, search, and filter state persisted in URL query params
- **Back navigation** — `BackToListLink` component preserves pagination via `sessionStorage`

### Quick Start with WordPress Content

```typescript
// Fetch transcripts with pagination and search
import { useTranscripts } from "@/hooks/useWordPress";
const { data, isLoading } = useTranscripts(
  page,
  perPage,
  searchQuery,
  categoryId,
);

// Fetch manuals with search
import { useManuals } from "@/hooks/useWordPress";
const { data, isLoading } = useManuals(page, perPage, searchQuery);

// Get a single transcript by slug (server-side)
import { getTranscriptBySlug, getAdjacentTranscripts } from "@/lib/wordpress";
const transcript = await getTranscriptBySlug("sermon-slug");
const adjacent = await getAdjacentTranscripts(transcript.date, transcript.slug);

// Get a single manual by slug (server-side)
import { getManualBySlug, getAdjacentManuals } from "@/lib/wordpress";
const manual = await getManualBySlug("manual-slug");
```

## ⏰ Scheduled Jobs

Run by GitHub Actions, so they work whichever host is live. They need `CRON_SECRET` as a repository secret (Settings → Secrets and variables → Actions), with the same value as on the hosts. Set it in **one** repository only, or each job runs more than once. Scheduled workflows run from `main`, and any of them can be run by hand from the Actions tab. Times are in UTC; Lagos is UTC+1.

| Job                 | Schedule (UTC)   | What it does                                                                                                                        |
| ------------------- | ---------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| `release-refresh`   | daily 00:00      | Pings WordPress's scheduler so posts due at the 00:30 WAT release slot publish, then refreshes manual/transcript pages              |
| `purge-live-chat`   | daily 02:00      | Deletes live-chat messages older than 7 days                                                                                        |
| `special-services`  | 15th, 07:00      | Adds next month's Sithrah (+ Thursday/Friday prep) and Season of the Spirit entries — skipped when switched off in Admin → Schedule |
| `service-reminders` | every 10 minutes | Sends the push notification about 30 minutes before a service (also needs the `VAPID` keys)                                         |
| `health.yml`        | every 6 hours    | Checks S3, Firestore, WordPress, Cloudinary, email and more; GitHub emails the repository owner if one fails                        |

GitHub may start a scheduled run a few minutes late; the jobs allow for that.

## 🏗️ Building for Production

```bash
npm run build
npm start
```

The build process:

- Compiles TypeScript with Turbopack
- Optimizes assets and code-splits routes
- Pre-renders static pages (SSG)
- Generates the first transcript, manual and sermon pages; every other content page (sermons, audio messages, video messages, legacy redirects) is built on its first visit and then cached (ISR)

**Local build notes:**

- Stop `npm run dev` before running `npm run build` — both write to `.next/`, and the build can fail with a misleading type error in `.next/dev/types`.
- `/api/sheet` resolves every gallery Google Photos link while building; on a slow connection it can exceed Next.js's 60-second per-route limit. The hosts' builders are normally fast enough.

## ⚠️ API Authentication

Admin routes require the signed-in admin's **Firebase ID token**. In admin pages, use the `authFetch` helper, which attaches it:

```typescript
import { authFetch } from "@/lib/authClient";

const response = await authFetch("/api/wp/publish", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(data),
});
```

Equivalent raw request: `Authorization: Bearer <Firebase ID token>`. Only accounts with the `admin: true` custom claim are accepted.

**Admin-only routes:**

- `/api/wp/content` (GET — lists drafts and scheduled posts), `/api/wp/media` (GET)
- `/api/wp/publish` (POST), `/api/wp/update` (PUT), `/api/wp/upload-media` (POST)
- `/api/fellowship/resolve-map` (POST)
- `/api/devotionals/upload` and `/api/devotionals/upload-url` (POST), `/api/devotionals/delete` (DELETE)
- `/api/popups/admin`
- `/api/quiz/admin/*` (except the public GET of `categories`)
- `/api/admin/audit-log`

**Public reads, admin writes:**

- `/api/schedule` — writes are POST/PUT/DELETE, plus `PUT { type: "settings", autoAddSpecials }`
- `/api/fellowship` — `?include=inactive` also needs a token
- `/api/wp/speakers`, `/api/wp/transcript-categories` — POST creates a minister/series or a transcript category; `?fresh=1` (uncached read) needs a token

### Revalidation Endpoint (Secret in Header, Not URL)

WordPress calls this when content changes; it can also be called by hand:

```javascript
fetch("/api/revalidate?type=transcript", {
  // or type=manual | sermon, or ?path=/some/page
  method: "POST",
  headers: { Authorization: `Bearer ${process.env.WEBHOOK_SECRET}` },
});
```

## 🗺️ Site Navigation Reference

| Section              | URL                        | Purpose                                           |
| -------------------- | -------------------------- | ------------------------------------------------- |
| Home                 | `/`                        | Landing page with overview of all content         |
| About                | `/about`                   | Church story, leadership, beliefs, events         |
| Gallery              | `/gallery`                 | Photo archive from church events                  |
| Media Hub            | `/media`                   | Central entry point for all media content         |
| Sermons              | `/sermons`                 | Audio recordings of messages                      |
| Transcripts          | `/transcripts`             | Written text of sermons (140+ available)          |
| Manuals              | `/manuals`                 | Sunday School teaching materials (111+ available) |
| Devotionals          | `/devotionals`             | Daily spiritual devotional content                |
| Video Messages       | `/video-messages`          | Video teachings and sermons                       |
| Listen Live          | `/listen-live`             | Live audio streaming of services                  |
| Live Video           | `/live`                    | Live video streaming of services                  |
| Testimonies          | `/testimonies`             | Community testimony submissions                   |
| Fellowship           | `/fellowship`              | House fellowship center locations                 |
| Contact              | `/contact`                 | Contact form and church location                  |
| Give                 | `/give`                    | Donation and tithing platform                     |
| Salvation            | `/salvation`               | Gospel message and spiritual guidance             |
| Welcome              | `/welcome`                 | New visitor landing page                          |
| Bible Quiz           | `/sermons/quiz`            | Quiz and leaderboard                              |
| Festival             | `/festival-of-jesus-reign` | Event details and registration                    |
| Admin Dashboard      | `/admin`                   | Overview of every admin area                      |
| Admin Church Content | `/admin/content`           | Publish/edit sermons, transcripts & manuals       |
| Admin Quiz           | `/admin/quiz`              | Quiz question & category management               |
| Admin Devotionals    | `/admin/devotionals`       | Devotional content management                     |
| Admin Fellowship     | `/admin/fellowship`        | House fellowship center management                |
| Admin Settings       | `/admin/settings`          | Schedule, pop-ups & audit log                     |
| Admin Testimonies    | `/admin/testimonies`       | Testimony moderation                              |

## 🎯 Design notes

### Quiz recovery

- **Progress recovery** via a per-user security question (answer hashed in a server-only `session_security` table; verified through `/api/quiz/recover`), so progress survives a new device or cleared history without accounts
- **Admin recovery codes** for locked-out players — chiefly those who picked a name before security questions shipped, who have no question to answer. An admin issues a code + signed link from the Players tab (`POST /api/quiz/admin/recovery-code`); only its hash is stored (`session_recovery_codes`), it works once, expires after 24h, and redeeming it clears any stale question so the player sets a fresh one immediately. Opening the link (`/sermons/quiz?recover=<token>`) restores progress automatically

### Performance Optimizations

- **Turbopack** for fast development and production builds
- **Server-Side Rendering** for SEO
- **Static Site Generation** for popular content
- **Incremental Static Regeneration** (5-min revalidation + on-demand webhook). Transcript and manual detail pages stay cacheable because search highlighting (`?q=`) is applied in the browser (`useUrlSearchQuery`), not on the server
- **Cached API routes** — the live-stream link (60s), manual themes, transcript lists and the latest devotional are cached; Bible verse and search responses are CDN-cached for a day
- **Cheap 404s** — unknown sermon IDs and junk legacy links return 404 without the expensive WordPress fallbacks
- **React Query caching** for client-side data; homepage MediaHub tabs load only when opened
- **Image optimization** — Cloudinary images are resized by Cloudinary itself (`cloudinaryLoader`) instead of being optimised twice; thumbnails declare `sizes`
- **Lean homepage bundle** — no Firebase client SDK on the homepage (the devotional prompt uses `/api/devotionals/latest`); Framer Motion's engine is lazy-loaded
- **Code splitting** per route
- **Service Worker** for offline support — pre-caches only the offline pages, never caches Next.js RSC/prefetch payloads, and keeps at most 150 entries

## 🔄 Application Flow

### Content Delivery Pipeline

```
WordPress (ikdadmin.nlwc.church)
  ↓ REST API
Next.js API Routes (/api/transcripts, /api/manuals, /api/sermons)
  ↓ Server-side fetch + cache
React Query (client-side cache, staleTime-based refetch)
  ↓
List Components (ManualsList, TranscriptsList, SermonsPageContent)
  ↓ Click item
Detail Page (Server Component with ISR, 5-min revalidation)
  ↓ Back button
List Page (pagination restored via sessionStorage)
```

### Quiz Flow

```
QuizLauncher (username + question count)
  ↓ Create session (Supabase)
QuizPlayer (fetch random questions from Firestore)
  ↓ Answer each question
Check answer (Firestore) → Save it and the score (Supabase)
  ↓ All questions answered
QuizResults (score, failed questions review, scripture recommendations)
  ↓ Submit score
Leaderboard (Supabase, top scores by username)
```

### Admin Flow

```
Admin Login (Firebase Authentication; API calls carry the ID token)
  ↓
/admin → Dashboard with links to every admin area
  ↓
/admin/content → Publish/edit sermons, transcripts (incl. new categories) and manuals (incl. Import from Word)
/admin/quiz → Add/Edit/Delete questions, Import CSV/JSON, Export
/admin/devotionals → Upload/Delete devotional content
/admin/testimonies → Approve/Reject submitted testimonies
/admin/fellowship → Fellowship centers (coordinates from the Maps link)
/admin/settings/schedule → Weekly services, special events, monthly auto-add switch
/admin/settings/popups → Announcements and site pop-ups
/admin/settings/audit-log → Who changed what, and when
```

### Data Flow Summary

| Data              | Source                 | Storage                            | Cache                     |
| ----------------- | ---------------------- | ---------------------------------- | ------------------------- |
| Transcripts       | WordPress REST API     | None (fetched on demand)           | ISR 5min + React Query    |
| Manuals           | WordPress REST API     | None (fetched on demand)           | ISR 5min + React Query    |
| Quiz Questions    | Firebase Firestore     | `quiz_questions` collection        | None (real-time)          |
| Quiz Sessions     | Supabase               | `sessions`, `quiz_attempts`        | None                      |
| Quiz Recovery     | Supabase               | `session_security` (hashed)        | None                      |
| Recovery Codes    | Supabase               | `session_recovery_codes` (hashed)  | None                      |
| Leaderboard       | Supabase               | `sessions` (aggregated)            | React Query               |
| Testimonies       | Firebase Firestore     | `testimonies` collection           | None                      |
| Fellowship        | Firebase Firestore     | `fellowship_centers` collection    | s-maxage 60 + React Query |
| Gallery Images    | Google Sheets          | Spreadsheet rows                   | API route cache           |
| Audio Sermons     | WordPress + Amazon S3  | None                               | React Query               |
| Devotionals       | Firestore + Amazon S3  | `devotionals` collection + PDFs    | ISR / 5 min (latest)      |
| Schedule          | Firebase Firestore     | `schedule_*` collections           | s-maxage 30               |
| Live Chat         | Firebase Firestore     | `live-chat` (purged after 7 days)  | None (real-time)          |
| Site Pop-ups      | Firebase Firestore     | `site_popups` collection           | —                         |
| Festival Sign-ups | Registration form      | Google Sheet                       | None                      |
| Contact Form      | Contact form           | Not stored (emailed to the church) | None                      |
| Media Progress    | Browser `localStorage` | Per-device                         | None                      |
| List Pagination   | URL query params       | `sessionStorage` (for back nav)    | None                      |

## 📚 Documentation

- **[mobile/README.md](./mobile/README.md)** — the mobile app
- **[.env.example](./.env.example)** — every environment variable, with comments
- **[firestore.rules](./firestore.rules)** — Firestore security rules (publish via the Firebase Console; see Security)
- **[.github/workflows/daily-jobs.yml](./.github/workflows/daily-jobs.yml)** — scheduled jobs
- **[.github/workflows/ci.yml](./.github/workflows/ci.yml)** — CI pipeline
- **[supabase/migrations/](./supabase/migrations/)** — quiz database schema
- Most design decisions are documented in comments next to the code they explain

## 🧰 Development checks

CI (`.github/workflows/ci.yml`) runs on every push to `main` or `mobile-dev` and on every pull request:

- **Lint** (`npm run lint:ci`): fails on any error, or on more warnings than the limit in `package.json`, currently 38. When you fix warnings, lower that number; never raise it.
- **Type-check, tests and a production build**. The build uses placeholder Firebase settings, so CI needs no secrets.
- **Server routes load** (`npm run check:server`, after a build): loads every API route under the module restriction Vercel applies. A package that breaks this passes the tests and the build, then answers 500 once live.
- **`npm audit`**: reported, but doesn't fail the run.

Changes under `mobile/` or `src/` also run `mobile-ci.yml`, because the app reuses some of this code.

Also useful to know:

- `npm install` turns on the pre-commit hook in `.githooks/`, which lints the files you commit (skip once with `git commit --no-verify`).
- The codebase is formatted with Prettier: run `npm run format` before committing.
- Server errors: every uncaught error in a page, route or server action is written to the function logs as one JSON line (`src/instrumentation.ts`); handled ones can use `reportError` from `lib/devLog`. An error tracker such as Sentry plugs into the same two places.

### Dependency updates

Dependabot opens grouped update PRs every Monday, for versions at least 5 days old (security fixes don't wait).

- **Website, minor and patch versions**: merge themselves once CI passes, but only in the repository where the Actions **variable** `AUTO_MERGE_DEPS` is `true`. Set it only in the one the live site deploys from, then pull `main` before starting new work, as it moves on its own.
- **Major versions, the mobile app and GitHub Actions**: need a person to review and merge.

## 🤝 Contributing

1. Start from `dev` and make your changes there (or on a branch from it)
2. Run `npm run lint:ci`, `npm run typecheck`, `npm test`, `npm run build` and `npm run check:server`
3. Push, then open a pull request from `dev` to `main`, so CI checks it before it goes live
4. Merge once CI passes, then run `npm run health` when the deploy has finished

Merging to `main` is what deploys the site.

## 📄 License

This project is proprietary and confidential. © 2026 New and Living Way Church, Ikorodu.

## 🙏 Acknowledgments

- Next.js team for the amazing framework
- Netlify and Vercel for hosting and deployment tools
- WordPress community for the robust CMS
- Church leadership for their vision and support

---

**Built with ❤️ for the NLWC Ikorodu community**
