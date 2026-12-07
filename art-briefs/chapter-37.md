# Chapter 37 — Changing fields

Art for Violet. Placeholders in `src/ui/em-art.tsx`. Same tokens as chapters 35 and 36: paper `#f1eadc`, ink `#1d1b16`, electromagnetics accent `#5b5fc7` (text `#5458b9`), rust `#b24a2c`. Heroes are `0 0 640 280`. The badge is the same medal as the other two chapters, `0 0 72 72`.

No borrowed characters, no school names, no course numbers.

## Images

### Changing flux — `faraday`

Where: chapter hero, the induction lesson, the Lenz lesson, the crank-light boss.
Scene: a bar magnet (rust half labeled N, teal half labeled S) moving toward a simple coil of two loops. A short arrow between them. No hands required. If a hand is added later, it should be an original, unbranded one, and it should not resemble a known character.
Size: 640×280.

### Flux — `flux`

Where: the flux lesson and the generator lesson.
Scene: several horizontal teal field lines and one ink loop tilted in them, so it is obvious the loop is not face-on. Caption `Φ = B A cos θ`.
Size: 640×280.

### Four facts — `maxwell`

Where: the Maxwell lesson.
Scene: four paper cards in a row, numbered 1–4, with the short lines: "charges source E", "B lines close", "changing B makes E", "changing E makes B". Monospace numbers in teal circles. This can stay typographic. It does not need a portrait of anyone.
Size: 640×280.

### Badge — Flux Keeper

Where: boss award and the progress page.
Scene: a narrow coil and three short teal ticks leaving it, suggesting a changing field. Teal ring, paper center. The name "Flux Keeper" sits next to the badge in the page.

## Interactive picture

`GeneratorLab` in `src/ui/GeneratorLab.tsx`: a coil that rotates with the angle (and a Spin button), field lines beside it, and a two-curve chart where the flux cosine and the emf sine are drawn together. A dashed cursor tracks the angle. Peak emf, flux linkage, and the emf right now are read out underneath. Same palette. Replacing the still of the magnet does not require redrawing this chart.
