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

- Dark version of John's light design. All text comes from `CONTENT.md`, word for word, kept in `src/lib/content.ts`; hide any section with no text there
- Background `#07131D`, cards `#10273A`, raised panels `#17364C`
- Text `#F3F8F9`, secondary text `#A9C0CC`, accent and links `#9FE0EA`
- Main button `#A9E3E8` with `#10273A` text: "Start your edit" (never "Hire me"), an aqua pill with an arrow in a dark circle (`StartButton.tsx`, `.btn-start`); arrow slides through, slight pull to the cursor and aqua glow on hover, presses in on tap; smaller in the menu, one line at 360px
- Contact card: radial gradient, `#1D6A86` top right to `#10273A`
- Flat `#07131D` page background: no gradient or glows behind the page
- Inter; large, tight, bold headings; floating frosted dark menu; 36px rounded cards; pill buttons
- Logo: crop `jhn-logo.webp` to its emblem with CSS and blend out the black; never redraw it
- Videos: YouTube thumbnails with a fallback size; play in a pop-up that loads YouTube only on click
- The site should feel like an editing timeline: cuts, wipes, zooms and a playhead

## Sections

Spacing: one container (`.container-site`: max-w-6xl, 20px sides on phones, 32px on desktop) for menu, sections, contact card and footer; only the opening runs the full width. 112px between sections on desktop, 72px on phones; heading to content 48px / 32px.


Home, in order:
1. Opening (`Opening.tsx`, `HeroReel.tsx`, `.hero-*`): full-width headline, "Video" left and "Editor." right, 16:9 rounded frame beside "Video" cycling the 3 Selected work thumbnails (jump cut every 2.5s, click plays), line left of "Editor.", description, tools and buttons along the bottom. Phones and upright tablets: stacked, text and buttons first, visible without scrolling, then the frame
2. Client names: moving row
3. Selected work: stacked scroll scene with the 3 featured videos
4. More edits: filter pills (sliding aqua pill); desktop 3-column grid with the first card 2x2 and no holes, phones a snapping swipe row; cards wipe in from alternating sides with a playhead sweep, glide on filter change
5. From raw footage to final cut: editing timeline, playhead lights up Story, Cut, Sound, Finish
6. About: photo left in a rounded frame (max 380px, wipe on scroll), heading and three paragraphs right; photo above on phones. Text lights up word by word on scroll (`LightUpText.tsx`, opacity only)
7. Contact (`ContactForm.tsx`): gradient card, heading and line left, form right (stacked on phones). Pills for "What do you need?"; name, need and message required, errors beside fields; Send on WhatsApp (wa.me with the CONTENT.md message) and Send by email (mailto, same message); nothing sent to a server, draft kept in sessionStorage; Copy email address link. Fields 16px and never move or resize while typing

Footer on every page (`Footer.tsx` in the layout, background `#07131D`): giant "John" (`FooterName.tsx`: page-colour cover with the word cut out as an SVG mask over the film; `public/videos/footer-reel.mp4` if present, otherwise bright YouTube thumbnails with slow zoom and pan, hard cut every 1.5s; lightened; loads when near, stops off screen; letters rise J-o-h-n once, film drifts with the cursor on desktop, Reduce Motion one still). Then a thin line and one row: logo, menu, Email/YouTube/Instagram/LinkedIn icons (phones: logo and icons, links below); then a small copyright line with the current year. 14–16px below the name.

Also a Work page with all 14 videos and the same filters. Keep the site hidden from search until launch is approved.
- `jumpcut.framer.website` is a reference for section order only; do not copy its design, wording or code
- Logo: `public/brand/`. Photo of Akinola: `public/images/`. Use the files as supplied; do not redraw or edit them (a CSS crop and shield-shaped mask of the logo is allowed)

## Animation

- Animate transform and opacity where possible, for smooth motion on iPhone
- Clean up every GSAP animation when its component unmounts
- Respect Reduce Motion, and stop moving rows when they are off screen
- Moving rows stop when off screen and while hovered or touched
- Opening: headline letters rise from behind a mask; on wide screens the stage holds (CSS sticky) while scroll parts the words, grows the frame to full screen (laid out full size, scaled down, transforms only) and picks the shot, ending on the sharpest still; stacked layout scrubs without holding; first thumbnail only with Reduce Motion. Selected work keeps the stacked scroll
- Text and buttons must work before and without animation
- Contact form plays like a timeline: heading wipes in, fields cut in once; a clip per field fills with aqua as it is completed and the playhead moves on; floating labels, glow and drawn underline on the active field; pills pop in and bounce when chosen; live chat bubble of the message; errors shake once; one light sweep over the send buttons when ready; on tap press, arrow flies off, bubble lifts, app opens within 0.4s; no "Sent"
- Cursor (`CameraCursor.tsx`, in the layout): desktop mouse only, never touch or Reduce Motion; SVG camera whose lens tip is the click point, position set straight from the event (only tilt and size smoothed), grows over links, viewfinder over videos, snap on click; in the top layer above the video pop-up, never blocks clicks; normal cursor hidden only once it shows, and kept for fields, paragraphs, YouTube players and /admin
- Scrolling: desktop Lenis (lerp 0.12), menu links take about 1s and land headings clear of the menu; iPhone keeps native scrolling, no snapping or scroll-jacking. Avoid backdrop blur over moving content

## Security

- Keep secret keys in `.env.local`, never in the repository or browser code
- Check the admin login on the server for every admin action
- Turn on row level security for every Supabase table
- Upload videos straight from the browser to R2 with short-lived signed links

## Git

- Do not add Claude as an author or co-author
- Do not add "Generated with Claude Code" or session links to commits or pull requests
