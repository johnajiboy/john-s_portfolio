# Logo guide

The logo is the eagle in its shield, alone, with no lettering. Approved on 25 December 2026.

## Which one to use

| Where | Use | File |
| --- | --- | --- |
| Dark, coloured or photo backgrounds | Full colour | `public/brand/eagle.svg` |
| White or pale paper, one-colour print, stamps | All black | `public/brand/eagle-black.svg` |
| One colour on a dark background, watermark on a video | All white | `public/brand/eagle-white.svg` |
| Anywhere that won't take an SVG (Word, email, video editors) | Large picture, see-through background | `public/brand/eagle.png` (1829 x 2000) |
| 24px or smaller | Simplified head | `src/app/icon.svg` |

## Rules

- Keep the full shield 40px tall or more on screens. At 24px or less, use the simplified head
- Leave clear space around it: at least a tenth of its height on every side
- Never stretch, crop, tilt or recolour it, or add shadows, glows or words to it
- Colours: black `#000000` and white `#FFFFFF`. Icon background: `#07131D`

## On the site

`src/components/Logo.tsx` is the only logo component. The width follows the height, so it can't be stretched.

```tsx
<Logo />                                  // menu, 40px tall
<Logo size={64} />                        // footer
<Logo theme="white" size={48} />          // "colour", "black" or "white"
<Logo variant="icon" size={16} />         // simplified head
<Logo label="John Akinola" />             // when it isn't inside a link that has a name
```

| Place | Height | Background |
| --- | --- | --- |
| Menu on every page, "page not found" included | 40px | `#10273A` |
| Footer | 64px | `#07131D` |
| Sign in, reset and new password | 44px | `#07131D` |
| Admin: sidebar on computers | 40px | `#10273A` |
| Admin: top bar on phones and tablets | 40px | `#07131D` |
| Admin "Almost ready" page | 48px | `#07131D` |

## Icons and sharing picture

| File | Size | Used for |
| --- | --- | --- |
| `src/app/icon.svg` | any | Browser tab |
| `src/app/favicon.ico` | 16, 32, 48 | Browser tab, older browsers |
| `src/app/apple-icon.png` | 180 | iPhone and iPad home screen |
| `public/brand/app-icon-192.png`, `app-icon-512.png` | 192, 512 | Android home screen |
| `public/brand/app-icon-maskable-512.png` | 512 | Android, when the phone cuts the icon to a shape |
| `src/app/opengraph-image.png` | 1200 x 630 | Picture shown when the link is shared |

Next.js adds the tags for the files in `src/app`; `src/app/manifest.ts` lists the Android ones.

`public/brand/jhn-logo.webp` is the old 110px file. Nothing uses it; it is kept as the original.
