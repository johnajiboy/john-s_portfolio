# John Olubiyi Akinola portfolio

Animated, dark-themed portfolio for a video editor, with a private admin page.
`PRD.md` is the source of truth. Read it before starting any phase.

## Stack

- Next.js (App Router), TypeScript, Tailwind CSS, hosted on Vercel
- Supabase: database, admin login, access rules
- Cloudflare R2: uploaded videos
- GSAP with ScrollTrigger: scroll scenes
- Motion for React: cards, filters, page changes
- Lenis: smooth scrolling on desktop
- Resend: enquiry emails

## How to work

- Build one phase from the PRD at a time, then stop so it can be tested
- Build each section's animation with the section, not afterwards
- Run lint, type check and a production build before saying a phase is done
- If the PRD leaves something open, ask instead of guessing
- Never invent work, clients, services or biography text; leave a clearly marked gap

## Design

- Background `#0B0F10`, panels `#151B1D`, text cream `#F5EBD7`, accent aqua `#5FE0D6`
- The site should feel like an editing timeline: cuts, wipes, zooms and a playhead
- `jumpcut.framer.website` is a reference for section order only; do not copy its design, wording or code
- Logo: `public/brand/`. Photo of Akinola: `public/images/`. Use both as supplied; do not redraw or alter them

## Animation

- Animate transform and opacity where possible, for smooth motion on iPhone
- Clean up every GSAP animation when its component unmounts
- Respect Reduce Motion, and stop moving rows when they are off screen
- Text and buttons must work before and without animation

## Security

- Keep secret keys in `.env.local`, never in the repository or browser code
- Check the admin login on the server for every admin action
- Turn on row level security for every Supabase table
- Upload videos straight from the browser to R2 with short-lived signed links

## Git

- Do not add Claude as an author or co-author
- Do not add "Generated with Claude Code" or session links to commits or pull requests
