# ARC (Atom Robotics Club) Theme Notes

## Colour Palette
- Primary: `--orange` = `#FF4500` (all accent colours collapsed to this single hue)
- Light accent: `--orange-light` = `#FF6B35`
- Pale wash: `--orange-pale` = `#FFF0EB`
- Ink / dark: `--ink` = `#111111`, `--green` = `#222222`
- Muted text: `--muted` = `#666666`
- Surface: `--surface` = `#f8f8f8`
- Border: `--border` = `#e8e8e8`
- Background: `#ffffff`
- Footer bg: `#0E0F12` (dark)

## Fonts
- Body / headings: `--font-bricolage` → Inter (400–900), loaded via Google Fonts
- Display / labels: `--font-space-grotesk` → Space Grotesk (400–700)
- Cursive accent: `--font-caveat` → Caveat (600–700)
- All three loaded in `globals.css` via `@import url(fonts.googleapis.com)`

## Logo & Brand
- Text-based brand stack: "ATOM" (900 Inter) + "Robotics Club" (800 orange) + motto "Learn. Build. Deploy. Impact."
- No image logo — pure CSS/text brand in `.brand-stack`
- Footer brand: inverted white text on dark bg

## Key CSS Variables (`:root`)
```
--ink, --panel, --paper, --muted, --line
--blue, --red, --yellow, --green (all mapped to #FF4500 or #222)
--orange, --orange-light, --orange-pale
--bg, --surface, --border
--font-bricolage, --font-space-grotesk, --font-caveat
```

## Design Direction
- White background, single orange accent (`#FF4500`)
- Glassmorphism on pillar cards (`backdrop-filter: blur(24px)`)
- Ambient aurora orbs (orange radial gradients, `blur(50–60px)`)
- Floating pixel squares (peach + orange, decorative)
- Marquee strip between hero and about
- 2px solid borders throughout (not subtle 1px)
