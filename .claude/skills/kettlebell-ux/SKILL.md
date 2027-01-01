---
name: kettlebell-ux
description: Design and training rules for the Sixteen kettlebell app. Use before changing any screen, copy, video, ladder, rep scheme or reward in this project, so changes keep the user training and progressing safely with one 16 kg bell.
---

# Sixteen: design rules

**User:** returning beginner, one 16 kg kettlebell, wants fat loss and muscle. The app succeeds when they train three times a week for months.

## Behaviour
1. One obvious next action per screen. Today opens with a Start button that says how long it takes.
2. A bad day has a smaller option, never a zero. The short session keeps the habit and holds the level.
3. Count weeks, not days. An unfinished week never breaks a streak. Rest days are part of the plan.
4. Never shame. After time off: step down, say welcome, start.
5. Reward work done (chalk marks, load moved, rungs climbed), never weight lost. Body numbers are weekly and optional.
6. Always show what earns the next rung, in the user's own terms ("1 solid session to 4 × 8").

## Training
1. The bell is fixed, so progress in this order: skill, volume, density (less rest), harder variation.
2. Climb on two Solid sessions or one Easy. Two Hards or any pain steps down. Nine building sessions, then three easy.
3. A move that needs another skill gets a `needs` gate (clean needs single-arm swing).
4. Keep every session at or under 40 minutes. `npm test` enforces this.
5. No spot-reduction claims, no calorie targets, no diagnosis. Pain copy points to a professional.
6. Do not copy Wildman's paid programs. Public videos and the skill tree are the source. Mark anything else `src: 'added'`.

## Look
- Yellow `#ffd21f` is the competition colour for 16 kg. Full yellow screen = work. Black screen = rest. Do not use yellow for anything else large.
- The bell carries one chalk mark per session this week. That is the only illustration.
- Barlow Condensed for headings and numbers, system font for text. Rep and rest numbers must be readable from two metres.
- Player buttons sit at the bottom, 58 px or taller, for tired, chalky hands. Everything else is at least 44 px.
- Charts: one series, ink marks, tap to read a value.

## Words
Short, warm, direct. Say "solid session", "rung", "easy week". Errors say what to fix. No exclamation marks, no emoji, no hype.

## Videos
Tap to load, play inline, never autoplay on arrival. Run `npm run check-videos` after changing an id: it confirms each one is live and on Mark Wildman's channel. Never guess an id. If none is confirmed, leave `yt` out and the app links to the playlist.
