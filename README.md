# Prayer Lock — Expo / React Native (flex build)

All 25 screens, implemented in React Native to match the auto-layout Figma
frames (nodes 7:535, 7:573, 15:*, 16:*). These frames use flex column layout
(justify-end / justify-between), which maps 1:1 to RN flexbox — so this build
follows the design's own layout structure rather than absolute positioning.

## Run it

### Option A — Expo Snack (fastest, gives you a QR)
1. https://snack.expo.dev
2. Paste `App.js` into the Snack `App.js`.
3. Add dependencies in the right panel: `expo-linear-gradient`, `@react-native-community/slider`.
4. Open the **My Device** tab → scan the QR with **Expo Go**.

### Option B — Local
```bash
npm install
npx expo start   # scan the printed QR with Expo Go
```

## Screens (in flow order)
Get Started · Language · Block apps · Unlock apps · Ready to step out ·
Intro (answer honestly) · Age · Sex · Denomination · What gets in the way ·
Goals (multi) · Thriving faith (multi) · Relationship with God · Phone hours
(slider) · Prayer days (slider) · 9 years 🤯 · 9 years back to God ·
Preparing 🐮 · Name entry · Thank you · How it works · 20,000+ social proof.

## Notes
- Use the on-screen buttons, or the Prev/Next dev bar to review. State carries
  forward (typed name, slider values, selections).
- Fonts fall back to platform serif + system sans (add Matter / Rhymes Text via
  expo-font to match exactly).
- App icons, cow mascot, hero art, and gradient-filled text use placeholders.
