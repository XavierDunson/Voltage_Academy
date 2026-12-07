# Chapter 36 — Magnetic fields

Art for Violet. Placeholders live in `src/ui/em-art.tsx`. Same tokens as chapter 35. Paper `#f1eadc`, ink `#1d1b16`, electromagnetics accent `#5b5fc7` (text `#5458b9`), rust `#b24a2c` for the needle and the second wire. ViewBox `0 0 640 280` for heroes, `0 0 72 72` for the badge. All three badges share one medal: a ring and a paper face.

No borrowed characters, no school names, no course numbers.

## Images

### Around the wire — `bfield`

Where: chapter hero, the moving-charge lesson, the two-wire lesson, the compass boss.
Scene: a wire seen on end (a small circle with a dot for "current toward you"), two concentric teal circles for the field, and a couple of small arrowheads showing the curl. Caption "thumb = current", set like a note in the margin.
Size: 640×280.

### Long wire — `wire`

Where: the force-on-a-wire lesson and the long-wire lesson.
Scene: a vertical ink wire, field circles growing as they leave it, and a short rust segment of a second wire sitting in that field. Caption "B falls as 1/r". The point of the picture is the 1/r, so the outer circle should look clearly weaker or thinner.
Size: 640×280.

### Inside the coil — `solenoid`

Where: the solenoid and inductance lesson.
Scene: a row of elliptical turns, like a spring seen from the side, and one teal arrow running through the bore. Almost nothing drawn outside the coil. Caption `B = μ₀ n I`.
Size: 640×280.

### Badge — Compass Hand

Where: boss award and the progress page.
Scene: a small compass rose, needle tipped rust, ring in teal, paper center. The name "Compass Hand" is set beside the badge in the page, not inside the circle.

## Interactive picture

`WireLab` in `src/ui/WireLab.tsx`: current slider (toward you / away from you), distance slider, compass ticks on the circle, readout in microtesla next to Earth's 50 µT. Same palette. The stills can be replaced without touching this unless the needle shape should match the badge.
