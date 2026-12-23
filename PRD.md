# John Olubiyi Akinola portfolio PRD

Updated 23 December 2026

An animated, dark-themed portfolio that shows John Olubiyi Akinola's video editing and turns visitors into enquiries. Videos and text are edited from a private admin page, without touching code.

All starting wording comes from `CONTENT.md`. If the two files disagree about text, `CONTENT.md` wins. Once the admin is connected, what is saved there is what the site shows.

## Status

| Part | Status |
| --- | --- |
| Opening, client names, Selected work, More edits | Built |
| About photo and text (lights up word by word), contact form, footer | Built |
| From raw footage to final cut | To build |
| Work page | To build |
| Page title and description from `CONTENT.md` | To build |
| Admin page with YouTube links | Built and tested against a local stand-in; waiting for a Supabase project (README, "Connect the admin") |
| Video file uploads | To build |
| Loading sequence and final polish | To build |

## Goals

The site has one main job: get a visitor from watching the work to getting in touch.

| User | What they need |
| --- | --- |
| Potential client | See strong work within seconds, judge the style, get in touch |
| Creator or agency | Filter to the type of edit they want |
| Site admin | Add, edit, reorder and hide work from a phone or laptop |

Version 1 succeeds when:

- Akinola's work is on the first screen, before any scrolling
- Start your edit is one tap away from every page
- An admin can publish a YouTube video in under 2 minutes

## Scope

| Version 1 | Later | Not planned |
| --- | --- | --- |
| One-page Home and a Work page | Enquiries saved in the admin | Online payments |
| YouTube links and direct video uploads | Pricing and testimonials | Client logins |
| Admin for videos and Home text | Separate page for each project | Comments or likes |
| Page, scroll and hover animation | Automatic import from the YouTube channel | Blog |
| Email John and Copy email | Automatic video conversion | Light theme |

## Public site

### Menu

A floating, frosted menu stays at the top of every page, centred and only as wide as its contents: the logo emblem, then Work, About and the main "Start your edit" button.

- **Logo:** goes to the top of Home. There is no separate Home button in the menu.
- **Work:** opens the Work page. Until that is built, it scrolls to Selected work.
- **About and Start your edit:** scroll to those sections on Home, from any page
- **On phones:** the logo and Start your edit stay visible; the other links sit in a menu

### Home

Home follows the general flow of [Jumpcut](https://jumpcut.framer.website/), a Framer template for video editors. The design, wording and code are original.

| Order | Section | What it shows |
| --- | --- | --- |
| 1 | Opening | Oversized headline across the full width with a 16:9 frame set into it, switching between the Selected work thumbnails; line beside the second word; description, tools, See my work and Start your edit along the bottom (buttons visible without scrolling on an iPhone 13) |
| 2 | Client names | Moving row of client names |
| 3 | Selected work | Three featured YouTube videos on a film strip that runs sideways on scroll; a list on phones and upright tablets |
| 4 | More edits | Filters and the other 11 videos: a grid with a large first card on desktop, a swipe row on phones |
| 5 | From raw footage to final cut | Editing timeline with four steps: Story, Cut, Sound, Finish |
| 6 | About | Photo beside the heading and three paragraphs |
| 7 | Contact | Flat, full width: heading, then the line and the letter the form writes on the left, a ruled form on the right (stacked on phones) |

- The name is the opening headline. It is not shown in the menu.
- On phones, the opening text and buttons come before the video frame and are visible without scrolling
- A section with no text in `CONTENT.md` is not shown

### Work page

- All 14 videos, with the same filters as More edits: All, Commercial, Motion, Film, Music
- Reuses the More edits cards and video pop-up

### Videos

- Show the YouTube thumbnail, with a smaller size as a fallback
- Play in a pop-up on the site; YouTube loads only after a click
- Only one video plays at a time
- A video that cannot be embedded links to YouTube instead
- Titles are never cut off

### Contact

- A form writes the visitor's message for them: Your name, What do you need? (a row of tappable pills), When do you need it? (optional), Link (optional), Tell me about it
- Required: name, need and message. Clear errors beside the fields; nothing typed is ever lost, including after going to WhatsApp or Mail and coming back (kept in the browser tab only)
- **Send on WhatsApp** opens https://wa.me/447562926497 with the message from `CONTENT.md` filled in; **Send by email** opens the email app with the same message and the subject "Video project". Text is safely encoded
- Nothing is saved or sent to a server, and no "Sent" message is shown
- **Copy email address** is a small link that confirms with "Copied"
- Field text is at least 16px so iPhones don't zoom in

### Main button

"Start your edit" is the main button in the menu (slightly smaller), the opening and the contact section: an aqua pill with an arrow in a small dark circle. On hover the arrow slides through and comes back in, the button pulls slightly towards the cursor and gets a soft aqua glow; on tap it presses in. It fits on one line on a 360px phone.

### Footer

On every page, on the page background `#07131D`:

- A thin line, then the logo, large menu links (Home, Work, About, Start your edit) and plain icons (Email, YouTube, Instagram, LinkedIn). Phones: logo and icons in one row, links under them
- Small copyright line, with the year updating automatically
- A giant "John" in extra-bold Inter across the full width closes the page. Screen readers read "John" once

John's edits always play inside the letters, on phones and computers, with no hover or tap needed. The film sits behind a cover in the background colour with "John" cut out of it as an SVG shape (no background-clip on video). If `public/videos/footer-reel.mp4` exists it plays muted, looped and inline with no controls; until then the YouTube thumbnails fill the letters, cutting every 1.5 seconds and skipping dark ones. It loads only when the footer is near and stops while off screen. Until a picture has loaded, the letters are solid cream.

## Design

The look is dark and cinematic: flat deep navy surfaces and pale aqua accents, with no gradient or glow behind the page.

| Use | Colour |
| --- | --- |
| Background | `#07131D` |
| Cards | `#10273A` |
| Raised panels | `#17364C` |
| Main text | `#F3F8F9` |
| Secondary text | `#A9C0CC` |
| Accent and links | `#9FE0EA` |
| Main button | `#A9E3E8` with `#10273A` text |
| Contact and footer | Flat page background, no gradient |

- **Font:** Inter, with large, tight, bold headings
- **Shapes:** 16px rounded pictures and pill-shaped buttons
- **Width:** sections and footer run the full width with 20px sides on phones, 32px on desktop; only the floating menu is narrower
- **Space between sections:** 176px on desktop, 104px on phones

## Animation

The whole site moves like an editing timeline: scrolling plays it forward, and sections change with cuts, wipes and zooms.

| Where | Animation |
| --- | --- |
| Whole page | Aqua playhead line at the top tracks scrolling, with a marker for each section |
| Opening | Headline fills the first screen, one word per line, letters rising from behind a mask, with the 16:9 frame set beside "John". Scrolling holds the stage, parts the two words, grows the frame to full screen and cuts through the three shots (GSAP ScrollTrigger on Lenis). Before scrolling the frame jump-cuts every 2.5 seconds. Phones and upright tablets: native scrolling, words part and the frame opens to the screen edges. Reduce Motion: the same layout, still |
| Client names | Large names drift sideways in a row, faster while the page scrolls |
| Selected work | The stage holds while a film strip runs sideways: heading, then each video. Frames grow towards the middle, pictures drift inside them and titles rise letter by letter. Phones: frames grow as they scroll up |
| More edits | Pictures wipe in as they arrive, then cards glide to new places when the filter changes |
| From raw footage to final cut | A playhead moves on scroll and lights up Story, Cut, Sound and Finish |
| About | Photo is revealed by a wipe and drifts slightly on scroll; text lights up word by word on scroll |
| Contact | Heading letters rise, lines draw across and rows fade up (once). An aqua line draws under the row in use. The letter beside the form has ruled blanks that fill in as the visitor types. Errors turn the line coral. Rows never move or resize while someone types |
| Cursor | Desktop with a mouse: a small original video camera (cream body, aqua lens, blinking red light, lens tip is the click point) follows the mouse exactly and tilts as it moves; grows with an aqua lens glow over buttons and links; becomes a viewfinder with a play icon over videos; snaps with closing brackets on click; fades out when leaving the window. Normal cursor in form fields, over paragraphs, over YouTube players and on /admin; none on touch screens or with Reduce Motion |
| Footer | The line draws across and details fade up; the letters of "John" rise one after another with the last of the scroll, with the edits always playing inside them. Reduce Motion: one still image inside the letters |
| Loading | Logo appears while a timecode counts up, then cuts to the page; 1.5 seconds at most, first visit only |

Scrolling: on desktop, Lenis glides without feeling slow or floaty, and menu links reach their section in about 1 second with the heading clear of the menu. On iPhone, natural scrolling: no scroll-jacking or forced snapping. Anything off screen pauses, and nothing jumps as images load.

Rules:

- Text and buttons work straight away; no animation blocks scrolling or tapping
- Entrance animations play once and last no more than 0.8 seconds (each headline letter, one after another)
- Moving rows stop when off screen, and while hovered or touched
- There is no Pause motion button
- Visitors with Reduce Motion turned on see simple fades and no automatic movement
- On iPhone, videos play inline, buttons are at least 44 by 44 points, and content stays clear of the notch and home bar

## Admin page

The admin lives at `/admin`, needs a login and works on a phone. It is not linked from the public site. There is no public sign-up: accounts are created by invitation only, in the Supabase dashboard.

It has three pages, Videos, Filters and Home text, in the same style as the contact form: flat background, thin ruled lines, large plain headings and pill buttons, with no boxes, gradients or glows.

- **Order:** drag a row by its handle, or focus the handle and use the arrow keys. It saves at once.
- **Selected work:** 1 to 6 videos. The opening and the film strip adjust to the number.
- **Headline:** exactly two words. The size adjusts to their length.
- **A filter that is removed:** its videos stay on the site, under All only.
- **Leaving with unsaved changes:** the admin asks first.
- **Passwords:** at least 12 characters. A reset link works once, in the browser that asked for it, and signs out every other device.

### Add a YouTube video

1. Paste a YouTube link: standard, `youtu.be` or Shorts.
2. The admin fetches the title and thumbnail and shows a playable preview.
3. Edit the title and type, and choose the filter.
4. Save as a draft or publish.

Unlisted videos work. Private videos, and videos with embedding turned off, show an error before saving.

### Upload a video file

1. Choose or drag in an MP4 of up to 500 MB.
2. The admin checks the format and size before the upload starts.
3. A progress bar shows the upload, with cancel and retry.
4. Pick a frame from the video as the cover, or upload an image.
5. Add the same details as a YouTube video, then save or publish.

Files must be H.264 video with AAC audio, because iPhone HEVC recordings do not play in every browser. A rejected file gets a message explaining how to export it correctly.

### Everything the admin can change

| Area | What the admin can do |
| --- | --- |
| Videos | Add, edit, replace, drag to reorder, unpublish and delete |
| Selected work | Choose which videos are featured, and their order |
| Filters | Add, rename, reorder and remove |
| Home text | Opening, client names, About and contact. Process text joins when that section is built |
| Photo and links | About photo, email address and social links |

Acceptance rules:

- Drafts are never visible to the public, including by direct link
- Published changes appear on the live site within 1 minute
- Deleting asks for confirmation and also removes any uploaded file
- A failed upload never creates a broken video on the public site

## Technical design

| Part | Choice | Why |
| --- | --- | --- |
| Site and admin | Next.js, TypeScript, Tailwind CSS on Vercel | One codebase for both |
| Animation | GSAP with ScrollTrigger, Motion for React, Lenis | Scroll scenes, cards and filters, smooth desktop scrolling |
| Database and login | Supabase | Database, accounts and access rules together |
| Uploaded videos | Cloudflare R2 | No charge for viewing traffic |

### Limits that shape the build

- **Hosting:** Vercel's free Hobby plan is for [non-commercial personal use only](https://vercel.com/docs/limits/fair-use-guidelines). A site seeking paid work likely needs Pro, so confirm before launch.
- **Video size:** Supabase's free plan [caps files at 50 MB](https://supabase.com/docs/guides/storage/uploads/file-limits). R2 includes [10 GB of free storage a month](https://developers.cloudflare.com/r2/pricing/), roughly 100 videos of 100 MB.
- **Upload route:** Vercel functions have a [4.5 MB request limit](https://vercel.com/kb/guide/how-to-bypass-vercel-body-size-limit-serverless-functions). Videos must go straight from the browser to R2 using a short-lived signed link.
- **Inactivity:** free Supabase projects [pause after a week without activity](https://supabase.com/pricing). Public pages are cached so they stay up, but the admin would stop until the project is restarted.

### Data model

| Table | Main fields |
| --- | --- |
| `videos` | youtube_id, title, type, filter_id, featured, position, status, published_at |
| `filters` | name, position |
| `clients` | name, video_id, position |
| `site_content` | One row: opening, client label, About, photo, contact wording, email, WhatsApp number and social links |
| `admins` | user_id, name, created_at |

Phase 4 adds the upload fields to `videos` (source, file and cover), and phase 2 adds the process steps. The tables, access rules and functions are in `supabase/schema.sql`. The About photo is kept in Supabase storage.

## Quality requirements

| Area | Requirement |
| --- | --- |
| Speed | Main content appears within 2.5 seconds on a mid-range phone on 4G |
| Smoothness | Animations hold 60 frames a second on a recent iPhone |
| Devices | Current and previous versions of Safari, Chrome, Edge and Firefox; widths from 360px |
| Accessibility | Keyboard use, visible focus, readable contrast and image descriptions |
| Admin security | Every admin action checked on the server; access rules on every table |
| Login security | Invitation-only accounts, limited login attempts, password reset by email |
| Secrets | Supabase and R2 secret keys stay in `.env.local` and Vercel's settings, never in the repository |
| Search | Page title and description from `CONTENT.md`; site hidden from Google until launch is approved; admin always hidden |

## Assets

| Asset | Status | Notes |
| --- | --- | --- |
| Photo of Akinola | Ready | `public/images/john-photo.jpg` |
| YouTube links | Ready | 14 videos in `CONTENT.md` |
| Logo | Larger file needed | `public/brand/jhn-logo.webp` is 110 by 110 pixels; ask for an SVG or a PNG at least 1,000 pixels wide |

## Build phases

1. **Home, top half:** done. Menu, opening, client names, Selected work, More edits, contact card and footer.
2. **Home, the rest:** process timeline, About text animation, Work page, page title and description.
3. **Admin with YouTube:** built; still to be tried with a real Supabase project. Login, videos and Home text. Done when a pasted link becomes a published video, and a signed-out visitor cannot open or use any admin feature.
4. **Video uploads:** done when a 500 MB MP4 uploads and plays on iPhone and Windows.
5. **Polish and launch:** loading sequence, timing, Reduce Motion, speed and accessibility.

### Launch checklist

- [ ] All 14 videos open and play in the pop-up
- [ ] Permission to show client work and names
- [ ] Text, photo and social links approved by Akinola
- [ ] Larger logo added, and the "BLVD" wording confirmed as his
- [ ] Email John and Copy email tested on a phone
- [ ] Tested on a real iPhone in Safari
- [ ] Domain connected
- [ ] Hosting and database plans confirmed
- [ ] Accounts owned by Akinola, with backup access agreed
- [ ] Site opened to Google

## Open questions

The build uses each assumption until someone changes it.

- [ ] Who needs admin access? Assumed: Akinola and the developer.
- [ ] Which domain will it use? Assumed: a Vercel address until one is bought.
- [ ] Is there a monthly budget for hosting? Assumed: free plans during the build, reviewed before launch.
