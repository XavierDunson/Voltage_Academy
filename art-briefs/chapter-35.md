# Chapter 35 — Electric fields and potential

Art for Violet. These are placeholders already wired into the app. Replace the matching function in `src/ui/em-art.tsx` (and the badge in `EmBadge`) and the picture updates everywhere it is used. Keep the viewBox `0 0 640 280` for lesson heroes. Badges are `0 0 72 72`.

No characters from anywhere else. No school names, no course numbers, no logos. The mascot, if a person appears at all, should be a new one. The placeholders are diagrams, not people, and that is a fine final direction too.

## Palette and mood

Warm paper `#f1eadc`, brighter paper `#fbf7ee`, ink `#1d1b16`. The electromagnetics accent is `#5b5fc7` (text `#5458b9`) for positive charge and field lines. Rust `#b24a2c` for negative charge. Serif for titles, JetBrains Mono for the numbered labels. Mood: a calm lab notebook. Stroke drawings, round caps, lots of paper showing. Take the colors from the unit tokens, not from a one-off palette.

## Images

### Field lines — `efield`

Where: chapter hero on the path, the components lesson, the field lesson, the boss.
Scene: a positive charge on the left, a negative charge on the right, four smooth field lines leaving the plus and ending on the minus. A tiny monospace label "FIELD LINES". No lightning bolts, no storm clouds.
Size: 640×280.

### Coulomb — `coulomb`

Where: first lesson, "Like charges shove".
Scene: two positive charges with arrows pushing them apart along the line that joins them, and the formula `F = k q q / r²` set small, like a caption, not a poster.
Size: 640×280.

### Uniform field — `plates`

Where: potential lesson and capacitor lesson.
Scene: two vertical plates, teal on the left and rust on the right, three even arrows crossing the gap. Caption `E = V / d`. The gap should feel like a calm sandwich, not a spark.
Size: 640×280.

### Badge — Field Walker

Where: the boss award and the progress page, once the poster boss is cleared.
Scene: a small teal arc or two, suggesting field lines, inside a teal ring on warm paper. No letters required. The name "Field Walker" is set in HTML next to it.

## Interactive picture (not a still)

`ChargeLab` in `src/ui/ChargeLab.tsx` is the draggable stand-in for the workbench: two charges and a probe, field arrows on a grid, readouts for field and potential. If a final illustration replaces the stills, leave this component alone unless the arrows themselves get a redraw. Same palette.
