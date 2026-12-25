# John Olubiyi Akinola portfolio

Animated, dark-themed portfolio for a video editor, with a private admin page.
`PRD.md` is the source of truth. Read it before starting any phase.

## Stack

- Next.js (App Router), TypeScript, Tailwind CSS, hosted on Vercel
- Supabase: database, admin login, access rules, About photo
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

- Dark version of John's light design. All starting text comes from `CONTENT.md`, word for word, kept in `src/lib/content.ts`; once Supabase is connected the site shows what the admin saved (`getSite()` in `src/lib/site.ts`), so sections take their content as props, never import it. Hide any section with no text
- Background `#07131D`, cards `#10273A`, raised panels `#17364C`
- Text `#F3F8F9`, secondary text `#A9C0CC`, accent and links `#9FE0EA`
- Main button `#A9E3E8` with `#10273A` text: "Start your edit" (never "Hire me"), an aqua pill with an arrow in a dark circle (`StartButton.tsx`, `.btn-start`); arrow slides through, slight pull to the cursor and aqua glow on hover, presses in on tap; smaller in the menu, one line at 360px
- No gradients anywhere on the page: footer, cards and captions are flat; captions sit under pictures, not over them. Contact is one flat aqua panel (`.hire`): its colour variables are swapped, so text is navy and errors are dark red there
- Flat `#07131D` page background: no gradient or glows behind the page
- Heading scale (`--h2`, `--h2-gap`, `--h3`, `--h3-small` in `globals.css`): h1 is the name in the opening; h2 is every section heading, one size and one gap below; h3 is every video title and process step, large in Selected work and small on the cards. Never set a heading size on one section alone, except to fit a held stage on a short screen or with many videos
- Inter; oversized, tight, extra-bold headings (`.display`, `MaskHeading.tsx`) whose letters rise from behind a mask; floating dark menu; 16px rounded pictures; pill buttons
- Logo: the approved eagle shield, alone; never add "BLVD" or any lettering. Always use `Logo.tsx` (variant, theme, size), never a picture file; `BRAND.md` says which version goes where. Tab, phone and sharing pictures are files in `src/app` and `public/brand`
- Videos: YouTube thumbnails with a fallback size; play in a pop-up that loads YouTube only on click
- The site should feel like an editing timeline: cuts, wipes, zooms and a playhead
- Pictures come from `src/lib/shots.ts` (cover and three inner frames of each YouTube video) through `Shot.tsx`; films with black bars get a fit there, never a one-off crop
- Videos open with `usePlayer()` (`Player.tsx`): the player grows out of the clicked picture, with previous, next, arrow keys and Escape

## Sections

Spacing: sections and footer run the full width (`.container-full`: 20px sides on phones, 32px on desktop); the floating menu (`Nav.tsx`) is centred and only as wide as its contents (logo, Work, About, "Start your edit"; no name), a pill marks the section on screen, and on phones it opens in place. 176px between sections on desktop, 104px on phones.


Home, in order:
1. Opening (`Opening.tsx`, `Timeline.tsx`, `HeroReel.tsx`, `.hero-*`): John's edits as three timeline layers sliding under a fixed playhead, with a 16:9 monitor on it cutting through the Selected work videos (click plays); "John Akinola" edge to edge below, then line, description, tools and buttons. Phones and upright tablets: the same order, one word per line, both buttons visible without scrolling, even at 360 by 640
2. Client names (`ClientRow.tsx`): large names in a moving row that speeds up while the page scrolls; pointing at a name shows frames of that video by the cursor, clicking plays it
3. Selected work (`SelectedEdits.tsx`): on wide screens the stage holds, titles on the left and one large monitor on the right; scrolling moves through frames of each video, then wipes to the next, and an aqua line fills under its title. Titles shrink and move up when there are too many to fit. Phones and upright tablets: a list, each frame growing as it scrolls up
4. More edits (`MoreEdits.tsx`, `SkimCard.tsx`): heading left, filters right (`.seg`, sliding aqua pill, counts); desktop 3-column grid with the first card 2x2 and no holes, phones a snapping swipe row; moving the mouse across a card skims through its frames; pictures wipe in, glide on filter change
5. From raw footage to final cut (`Process.tsx`): the stage holds while a playhead finishes four layers: Story (a tangle becomes a line), Cut (loose clips join), Sound (a flat wave fills), Finish (title and colour). Text in `processSteps`, not in the admin yet. Short laptop screens get a one-line heading
6. About: full-width heading, then photo left (wipes in, camera-frame corners close on it, drifts slightly) and three large paragraphs right; photo above on phones. Text lights up word by word on scroll (`LightUpText.tsx`, opacity only)
7. Contact (`ContactForm.tsx`, `.hire`): flat aqua panel, full-width heading, then the line and the letter the form writes on the left, a ruled form on the right (label left, answer right; stacked on phones). The letter is labelled "Your message" and has ruled blanks that fill in as the visitor types. Pills for "What do you need?"; name, need and message required, errors beside labels; Send on WhatsApp (wa.me with the CONTENT.md message) and Send by email (mailto, same message); nothing sent to a server, draft kept in sessionStorage; Copy email address link. Fields over 16px and rows never move or resize while typing

Footer on every page (`Footer.tsx` in the layout, flat `#07131D`): a thin line, then logo, large menu links and plain Email/YouTube/Instagram/LinkedIn icons, a small copyright line with the current year, and a full-width "John" (`FooterName.tsx`) closing the page. Its letters rise J-o-h-n with the last of the scroll. The edits always play inside the letters, on phones and computers, with no hover or tap needed (`public/videos/footer-reel.mp4` if present, otherwise bright YouTube thumbnails cut every 1.5s); loads when the footer is near, stops off screen, solid cream until a picture has loaded; Reduce Motion one still

Also a Work page with all 14 videos and the same filters. Keep the site hidden from search until launch is approved.
- `jumpcut.framer.website` is a reference for section order only; do not copy its design, wording or code
- Logo files: `public/brand/` (the drawing is approved; do not change it, and keep `jhn-logo.webp` as the original). Photo of Akinola: `public/images/`; use it as supplied

## Admin

- `/admin` (`src/app/admin`, `src/components/admin`): Videos, Filters, Home text, login and password reset. Flat, ruled rows (`.cf-row`), large plain headings, pills; no gradients or glows; errors in coral beside the field. Sidebar from 1024px, bottom tab bar below that (`Header.tsx`)
- Videos: paste-a-link box, then a switch between Selected work, More edits and Drafts (kept in `?show=`). Save bar (`SaveBar`) slides up only when something is unsaved; messages are a toast at the top (`Notice.tsx`)
- Each page wraps its content in `<Loading>`, so the menu always answers at once
- Sign in, reset and new password (`(open)/layout.tsx`, `.ad-enter`): one calm form column in the middle of the page, no picture. Labels above ruled fields, Show button on passwords, full-width pill, message in the space above it so nothing moves
- Without the two Supabase values the site uses `content.ts` and `/admin` says "Almost ready". Setup steps are in `README.md`
- Every page calls `requireAdmin()` and every action calls `getAdmin()` first (`src/lib/admin.ts`); `src/proxy.ts` is only the first gate. The database rules check again. Anything read from the address (`[id]`, `?video=`, `?show=`) is checked for shape first, and an unknown, malformed or deleted id all get the same "Not here" page. Test this again for every new page that takes an id
- Actions return a `Result`, check everything on the server, and call `updateTag(SITE_TAG)` so changes show at once
- Database: `supabase/schema.sql` is the source; `npm run db:setup` writes `setup.sql` (schema plus starting content). New tables need row level security and explicit grants
- The public site must keep working with 1 to 6 Selected work videos, any number of More edits, longer headlines, and the database down

## Animation

- Animate transform and opacity where possible, for smooth motion on iPhone
- Clean up every GSAP animation when its component unmounts
- Respect Reduce Motion, and stop moving rows when they are off screen
- Moving rows stop when off screen and while hovered or touched
- Opening: headline letters rise from behind a mask and the monitor opens outwards from the playhead; on wide screens the stage holds (CSS sticky) while scroll grows the monitor to full screen (laid out full size, scaled down, transforms only) and picks the shot, ending on the sharpest still; stacked layout scrubs without holding; first picture only with Reduce Motion.
- Text and buttons must work before and without animation
- Contact form stays calm: lines draw across and rows fade up once; an aqua line draws under the row in use; errors turn the line coral. No bounces, shakes or glows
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
