# John Olubiyi Akinola portfolio PRD

An animated, dark-themed portfolio that shows John Olubiyi Akinola’s video editing and turns visitors into enquiries. Videos are added and edited from a private admin page, without touching code.

## Goals and users

The site has one main job: get a visitor from watching the work to sending an enquiry.

| User | What they need |
| --- | --- |
| Potential client | See strong work within seconds, judge the style, get in touch |
| Creator or agency | Filter to the type of edit they want and check Akinola’s role on it |
| Site admin | Add, edit, reorder and hide work from a phone or laptop |

Version 1 succeeds when:

- Akinola’s edits are playing on the first screen, before any scrolling
- Hire me is one tap away from every page
- An admin can publish a YouTube video in under 2 minutes
- Every enquiry is saved and also sent by email

## Scope

Everything in the first column ships in version 1.

| Version 1 | Later | Not planned |
| --- | --- | --- |
| One-page Home flow, Work page and project pages | Pricing and testimonials | Online payments |
| YouTube links and direct video uploads | Automatic import from the YouTube channel | Client logins |
| Admin for videos, every Home section and enquiries | Automatic video conversion | Comments or likes |
| Page, scroll and hover animation | Case study pages with before and after clips | Blog |
| Contact form with email alerts | Booking calendar | Light theme |

## Public site

Every page has the same navigation: the logo on the left, then Home, Work, About and a highlighted Hire me button. It stays at the top while scrolling.

- **Logo and Home:** go to the top of the Home page
- **Work:** opens the full Work page
- **About and Hire me:** scroll smoothly to those sections on Home, from any page
- **On phones:** the logo and Hire me stay visible, and the other links sit in a menu

### Home

Home is one long scrolling page that follows the section flow of [Jumpcut](https://jumpcut.framer.website/), a Framer template for video editors. The visual design, wording and code are original.

| Order | Section | What it shows |
| --- | --- | --- |
| 1 | Opening | Availability badge, headline, one-line description, View work button and social icons over the showreel |
| 2 | Reel strip | Moving row of short, silent clips from recent edits |
| 3 | Selected edits | Four to six featured projects with category labels, then See all work |
| 4 | Short-form | Row of vertical videos that play on tap |
| 5 | Thumbnails | Moving gallery of thumbnail designs |
| 6 | About | Introduction, photo and editing tools, then Hire me |
| 7 | Services | Numbered cards with a description and what is included, then Hire me |
| 8 | Process | Five steps: brief, footage, edit, review, delivery |
| 9 | FAQ | Questions that open to show the answer |
| 10 | Hire me | Contact form beside the email address |
| 11 | Footer | Logo, quick links, email and social links |

- Every section can be shown, hidden and reordered from the admin, except the opening, Hire me and footer
- A section with no content is hidden automatically
- The reel strip uses short uploaded clips, because a row of YouTube players would slow the page
- A still image replaces the showreel if autoplay is blocked

### Work

- Animated grid of published projects, in the order set in the admin
- Category filters, such as Short form, Music video and Commercial; empty categories are hidden
- Cards support both widescreen (16:9) and vertical (9:16) videos without cropping the player
- Opening a card plays the video and shows title, client, year, Akinola’s role, tools used and description
- Each project has its own link that can be shared, and next and previous controls
- YouTube and uploaded videos look the same until played
- Only one video plays with sound at a time

### About

- Section 6 of Home, with its own link at `/#about`
- Photo, short introduction, editing tools and social links
- Optional CV or showreel link
- All text and images editable from the admin

### Hire me

- Section 10 of Home, with these form fields: name, email, project type (from the Services list), deadline, budget range (optional), footage or reference link (optional), message
- Clear error beside any field that needs fixing, with nothing typed being lost
- Success message after sending, with the expected reply time
- Email address and social links for people who prefer not to use the form
- Short privacy note saying what is stored and why

## Admin page

The admin lives at `/admin`, needs a login, and works on a phone. There is no public sign-up: accounts are created by invitation only.

### Add a YouTube video

1. Paste a YouTube link: standard, `youtu.be` or Shorts.
2. The admin fetches the title and thumbnail and shows a playable preview.
3. Edit the title, then add category, role, client, year, tools and description.
4. Save as a draft or publish.

Unlisted videos work. Private videos, and videos with embedding turned off, show an error before saving.

### Upload a video file

1. Choose or drag in an MP4 of up to 500 MB.
2. The admin checks the format and size before the upload starts.
3. A progress bar shows the upload, with cancel and retry.
4. Pick a frame from the video as the cover, or upload an image.
5. Add the same details as a YouTube video, then save or publish.

Files must be H.264 video with AAC audio, because iPhone HEVC recordings do not play in every browser. A rejected file gets a message explaining how to export it correctly.

### Manage everything else

| Area | What the admin can do |
| --- | --- |
| Work | Edit, replace the video, drag to reorder, feature on Home, unpublish, delete |
| Categories | Add, rename, reorder and remove |
| About | Edit introduction, photo, tools and social links |
| Home | Edit the availability badge, headline, showreel and reel strip; show, hide and reorder sections |
| Enquiries | Read, mark as replied, archive and delete |
| Services, process and FAQ | Add, edit, reorder, hide and delete items |
| Thumbnails | Upload, describe, reorder and delete images |

Acceptance rules:

- Drafts are never visible to the public, including by direct link
- Published changes appear on the live site within 1 minute
- Deleting asks for confirmation and also removes the uploaded file
- A failed upload never creates a broken public project

## Design and animation

The look is dark and cinematic, with the aqua and cream from Akinola’s thumbnails as accents. The whole site moves like an editing timeline: scrolling plays it forward, and sections change with cuts, wipes and zooms.

Proposed starting palette:

| Use | Colour |
| --- | --- |
| Background | Near-black `#0B0F10` |
| Cards and panels | Charcoal `#151B1D` |
| Main text | Cream `#F5EBD7` |
| Buttons, links and highlights | Aqua `#5FE0D6` |

### Motion across the site

- **Loading:** the logo draws itself while a timecode counts up, then a cut opens the page; 1.5 seconds at most, first visit only
- **Playhead:** a thin aqua line along the top tracks scroll progress, with a small marker for each section
- **Smooth scrolling:** eased on desktop; iPhone keeps its natural scrolling
- **Headings:** words slide up from behind a mask as each section arrives
- **Cursor:** on desktop it grows into a Play label over videos and a Drag label over rows
- **Buttons:** pull slightly towards the cursor, fill with aqua on hover and press in on tap
- **Page changes:** the clicked video expands into the project page; other pages change with a fast wipe

### Motion in each section

| Section | Animation |
| --- | --- |
| Opening | Headline appears letter by letter over the showreel; on scroll, the showreel shrinks into a framed player |
| Reel strip | Clips drift sideways, speed up with scrolling and can be dragged |
| Selected edits | The section holds in place while projects stack over each other like layers on a timeline |
| Short-form | Phone-shaped cards fan out from a pile, and the centre card plays silently |
| Thumbnails | Two rows drift in opposite directions; cards tilt towards the cursor |
| About | Introduction lights up word by word on scroll; the photo is revealed by a wipe; tool icons pop in one by one |
| Services | Each card slides over the last, and its number rolls into place |
| Process | A line draws itself down the page and lights up each step as it passes |
| FAQ | Answers slide open and the plus sign turns into a minus |
| Hire me | Fields rise in one by one; after sending, the button turns into a tick |
| Footer | His name fills the width of the screen, letter by letter |
| Work page | Cards glide to new positions when a filter changes, and preview silently on hover |

### Motion rules

- Text and buttons are usable straight away; no animation blocks scrolling or tapping
- Entrance animations play once and last no more than 0.8 seconds
- Moving rows have a pause button and stop when off screen
- Phones keep every section’s animation, with simpler versions of the stacked and dragged effects
- If a device struggles, the heaviest effects switch off before the page slows down

On iPhone:

- Hover effects become tap feedback
- Videos play inline and do not jump to full screen
- Content stays clear of the notch and home bar
- Buttons are at least 44 by 44 points

Visitors who have Reduce Motion turned on see simple fades and no autoplay.

## Technical design

The recommended build is Next.js on Vercel, with Supabase for data and login and Cloudflare R2 for video files.

| Part | Choice | Why |
| --- | --- | --- |
| Site and admin | Next.js with TypeScript and Tailwind CSS | One codebase for both |
| Animation | GSAP with ScrollTrigger, Motion for React and Lenis | GSAP runs the scroll scenes, Motion the cards, filters and page changes, and Lenis the smooth scrolling |
| Database and login | Supabase | Database, accounts and access rules together |
| Uploaded videos | Cloudflare R2 | No charge for viewing traffic |
| YouTube videos | Privacy-enhanced embed, loaded on click | Keeps pages fast |
| Enquiry emails | Resend | Simple to call from Next.js |

### Limits that shape the build

- **Hosting:** Vercel’s free Hobby plan is for [non-commercial personal use only](https://vercel.com/docs/limits/fair-use-guidelines). A site seeking paid work likely needs Pro, so confirm before launch.
- **Video size:** Supabase’s free plan [caps files at 50 MB](https://supabase.com/docs/guides/storage/uploads/file-limits), too small for many finished edits. R2 includes [10 GB of free storage a month](https://developers.cloudflare.com/r2/pricing/), roughly 100 videos of 100 MB.
- **Upload route:** Vercel functions have a [4.5 MB request limit](https://vercel.com/kb/guide/how-to-bypass-vercel-body-size-limit-serverless-functions). Videos must go straight from the browser to R2 using a short-lived signed link.
- **Inactivity:** free Supabase projects [pause after a week without activity](https://supabase.com/pricing). Public pages must be cached so they stay up, but the form and admin would stop. Use a paid plan or a scheduled daily check.

### Data model

| Table | Main fields |
| --- | --- |
| `projects` | title, slug, description, category\_id, client, year, role, tools, source (`youtube` or `upload`), youtube\_id, video\_key, cover\_url, preview\_key, aspect\_ratio, featured, position, status, published\_at |
| `categories` | name, slug, position |
| `site_content` | availability, headline, tagline, showreel\_key, introduction, photo\_url, tools, contact\_email, social\_links |
| `enquiries` | name, email, project\_type, deadline, budget, reference\_url, message, status, created\_at |
| `admins` | user\_id, name, created\_at |
| home\_sections | key, heading, visible, position |
| reel\_clips | video\_key, cover\_url, project\_id, position |
| thumbnails | image\_url, description, position |
| services | title, description, image\_url, included, visible, position |
| process\_steps | title, description, visible, position |
| faqs | question, answer, visible, position |

## Quality requirements

| Area | Requirement |
| --- | --- |
| Speed | Main content appears within 2.5 seconds on a mid-range phone on 4G |
| Smoothness | Animations hold 60 frames a second on a recent iPhone |
| Devices | Current and previous versions of Safari, Chrome, Edge and Firefox; widths from 360 px |
| Accessibility | WCAG 2.2 AA: keyboard use, visible focus, readable contrast, image descriptions |
| Admin security | Every admin action checked on the server; database access rules on every table |
| Login security | Invitation-only accounts, limited login attempts, password reset by email |
| Form security | Hidden spam trap, submission limits per visitor, server-side checks |
| Secrets | R2, Supabase service and email keys stay on the server and out of the repository |
| Privacy | Enquiries visible to admins only and deleted after 12 months unless still needed |
| Search and sharing | Title, description and cover image for every project; sitemap; admin hidden from search |

## Assets

| Asset | Status | Where it goes | Used in |
| --- | --- | --- | --- |
| Logo | Ready | `public/brand/` | Navigation, loading animation, footer, browser icon |
| Photo of Akinola | Ready | `public/images/` | About section |
| Showreel clip | Needed | Uploaded in the admin | Opening |
| Short silent clips | Needed | Uploaded in the admin | Reel strip |
| YouTube links | Needed | Added in the admin | Selected edits, Short-form, Work page |
| Thumbnail images | Needed | Uploaded in the admin | Thumbnails |

The logo needs to be an SVG for the drawing animation. With a PNG, it is revealed by a wipe instead.

## Build phases

Each phase ends with something that can be tested on a Vercel preview link.

1. **Foundation:** project setup, database, access rules and admin login, plus a working animation sample of the opening and Selected edits. Approve the sample before the other sections are built. Done when a signed-out visitor cannot open or call any admin feature.
2. **Admin with YouTube:** add, edit, reorder, feature and publish. Done when a pasted link becomes a published project.
3. **Public pages:** the full Home flow, its admin editors, the Work page and project pages, all with real content and each section’s animation built in. Done when an enquiry is saved and arrives by email.
4. **Video uploads:** direct upload, progress, format check and cover frame. Done when a 500 MB MP4 uploads and plays on iPhone and Windows.
5. **Animation and polish:** loading sequence, cursor, page changes and fine-tuning of every timing, then Reduce Motion, speed and accessibility fixes. Done when the quality requirements pass.

### Launch checklist

- [ ] At least six real projects published, with permission to show client work
- [ ] Introduction, photo, services and social links approved by Akinola
- [ ] Form tested from a phone, with the email received
- [ ] Tested on a real iPhone in Safari
- [ ] Domain connected
- [ ] Hosting and database plans confirmed
- [ ] Accounts owned by Akinola, with backup access agreed

## Open questions

The answer after each question is what the build assumes until someone changes it.

- [ ] Who needs admin access? Assumed: Akinola and the developer.
- [ ] Which email address receives enquiries? Needed before phase 3.
- [ ] What are the final work categories? Assumed: taken from his existing videos.
- [ ] Is there a showreel? Assumed: a 10 to 15 second silent clip cut from his best work.
- [ ] Is there a monthly budget for hosting? Assumed: free plans during the build, reviewed before launch.
- [ ] Which domain will it use? Assumed: a Vercel address until one is bought.
- [ ] Should budget ranges be shown on the form, and in which currency? Assumed: optional free text.
- [ ] Which services does Akinola offer? Assumed: short-form editing, long-form editing and thumbnail design.
