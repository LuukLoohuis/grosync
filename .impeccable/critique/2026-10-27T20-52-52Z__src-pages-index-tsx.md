---
target: CoupleCart hele app
total_score: 26
max_score: 40
na_heuristics: 
p0_count: 0
p1_count: 2
target_identity: "file:/Users/l.j.loohuis/Desktop/grosync/src/pages/Index.tsx"
target_fingerprint: "sha256:d332e3621f329cd67a2ce9cef4e0b731d8d14ce36758a62f7a4aac288bdd6a1f"
target_path: /Users/l.j.loohuis/Desktop/grosync/src/pages/Index.tsx
timestamp: 2026-10-27T20-52-52Z
slug: src-pages-index-tsx
---
Method: dual-agent (A: design review · B: detector + browser) + taste-skill lint/inspect + emil-motion inventory

## Design Health Score — 26/40 (Acceptable, top of band)
| # | Heuristic | Score | Key issue |
|---|---|---|---|
| 1 | System status | 3 | Tab bar hides after 2.5s idle without signal |
| 2 | Real world | 3 | "karretjes"/"Tegoed op" invented currency; "Cart Club" English; "Alle 1 recepten" |
| 3 | Control & freedom | 3 | Winkelmodus forward-only; Afronden silent with open items |
| 4 | Consistency | 2 | Item rendered 3 ways; H1 "Wat eten we?" on Vandaag + Recepten; orange = action + upsell + Bonus |
| 5 | Error prevention | 2 | Compare bar slides into tab slot (mis-tap 3x); Lijst leegmaken one tap |
| 6 | Recognition | 3 | Icon-only Cart Club / ideas; no autocomplete |
| 7 | Flexibility | 3 | Parsing, voice, swipes; no desktop shortcuts |
| 8 | Minimalist | 2 | ~1.5 item rows visible on Lijst with 6 items |
| 9 | Error recovery | 3 | Paywall reassures; compare retry |
| 10 | Help | 2 | Karretjes explained only when out |

## Specificity
~70% own: Voorraadkast tokens, Space Grotesk + Plex, Dutch voice, Winkelmodus, parsing. Generic: card-per-row, stock shadcn sheets (500ms ease-in-out), uppercase tracked labels, wireframe placeholder in Voorraad.
Detector: CLI 1 advisory (bounce-easing IntroOverlay.css:64, intentional). Browser: placeholder contrast 3.2:1 (ui/input.tsx:12, textarea.tsx:11), 11px text GroceryList.tsx:681, 10px tab labels Index.tsx:233, skipped heading RecipeList h1->RecipeTile h3, stragglers (no text-wrap pretty/balance anywhere), cream palette (brand, keep), stripes PantryScreen.tsx:305.
Taste lint 169 FAIL / 34 WARN: mostly app-legit (dialog shadows, list rules, productIcoon emoji thumbs). Real: uppercase tracked labels, Pantry stripes+mono, 13x h-screen, 5x transition-all. Auth screen: no h1, no value line, English tagline, guest path grey.

## Priority issues
1. [P1] Idle-hiding tab bar turns bottom into moving target (useIdleTabBar.ts + above-tabbar index.css:283). Tap meant for tab hits compare -> paywall / spends karretje. Fix: no idle-hide (scroll-direction at most), never slide credit-spending control into nav slot. harden.
2. [P1] Lijst controls crowd out list: ~14 targets above first row, ~135px fixed bars below, "Tegoed op" as primary button (GroceryList.tsx:676-684), duplicate trash (:325). distill + layout.
3. [P2] Motion ignores own tokens: sheets 500/300ms ease-in-out (ui/sheet.tsx:32) vs --dur-sheet 220ms/--motion-smooth; swipe springs back before folding (SwipeToCheck.tsx:109); new rows no entrance; Winkelmodus dept change no transition; global reduced-motion kills fades too. animate.
4. [P2] Winkelmodus forward-only, Afronden silent with open items (peak-end lost). harden.
5. [P2] Empty Voorraad: wireframe stripe box + mono caption (PantryScreen.tsx:300-307), no H1 when empty, three look-alike add rows to three lists. onboard + clarify.

## Persona red flags
Casey (one-handed in store): tab-bar trap; undo toast covers next row; can't go back an aisle; close top-right.
Jordan (partner via Cart Club): icon-only entry; "Tegoed op" on first visit; "Dit merk" heading over note field.
Alex (power user): no shortcuts, no autocomplete, purchase history keeps quantity ("+ 2 Bananen"), 500ms sheet on every edit.

## Minor
Check circle border 1.7:1 (fails 1.4.11); placeholder 3.2:1; plurals; missing space before "·"; uppercase labels TodayScreen.tsx:160,195,227 PantryScreen.tsx:346 Bonus; item 3 visual languages; no text-wrap pretty; h-screen -> dvh; transition-all x5.

## Questions
List only list, prices behind quiet "€"? List becomes Winkelmodus once checking starts? What does hiding 64px buy in an aisle? "3 gratis per maand" instead of karretjes?
