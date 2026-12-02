# Growsearch problem film

What goes wrong in a store without Growsearch. Seven numbered problems, 20
beats, 106.2 s in all. It never shows the fix.

## What the player gets

```ts
import { CHAPTERS, Screen } from "./search-film";
```

- `CHAPTERS`: `{ title, beats: { ms, sub?, gloss?, cursor?, url?, tab? }[] }[]`.
  Two optional extras on a beat, safe to ignore:
  - `cursorNarrow`: the same pointer target in the phone-width layout (the two
    layouts differ, so one position cannot fit both).
  - `subAt`: ms into the beat when the line fits best. Several lines react to
    something that only appears after the shopper has typed.
- `Screen({ chapter, beat, live })`: the browser view only. It fills its
  parent. Under 520px wide it switches to a phone layout (container query).
  `live={false}` pauses all its CSS animation. With reduced motion every beat
  is its finished frame.
- `STORE`: the made-up store's name and domain, in one place.

## Chapters and beats

| # | Problem | Beat | ms | Line | What happens |
|---|---|---|---|---|---|
| 1 | The search box doesn’t belong | 1 | 4600 | “Nice shop. What’s that grey box?” | The store's home page. A ring and a label land on the grey search box. |
| | | 2 | 5000 | “It looks like another website.” | Click: a dropdown of blue links. The store's look beside the box's look. |
| 2 | It doesn’t get how people type | 1 | 5400 | “Nothing? I was one letter off.” | Types “cofee gear under $50”. No results. Results: 0. |
| | | 2 | 5600 | “I said under $50.” | Spelled right. “under $50” ignored; $65 and $54 flagged. Over $50: 2 of 6. |
| | | 3 | 5600 | “I said NOT white.” | “linen shirt not white”. “not” ignored; white things flagged. White: 4 of 6. |
| 3 | You can’t just say what you want | 1 | 5600 | “Too many words for it.” | “waterproof jacket for hiking under $100”. No results. “Or use the filters”. |
| | | 2 | 5200 | “Fine. Tick, tick, tick, tick.” | A wall of 43 checkboxes. Four get ticked; the counter climbs. |
| | | 3 | 5200 | “A boot. A bag. And $129.” | Three results, all wrong. Jackets under $100: 0 of 3. |
| 4 | You can’t ask it anything | 1 | 4800 | “Maybe the chat can help.” | Three jackets. Clicks the help chat: orders, delivery, returns. |
| | | 2 | 5600 | “It can’t even see the jackets.” | Types “Which of these is lightest?” The bot only does orders. |
| | | 3 | 5600 | “It only knows orders.” | Types “Show cheapest first”. Not understood. Asked 2, answered 0. |
| 5 | No “Add to cart” in the results | 1 | 5000 | “Mug, beans, tumbler. Quick one.” | Three wanted things on one page; only “View product” links. Buttons: 0. |
| | | 2 | 5000 | “Open the page. Add. Go back.” | The mug's product page. Add to cart, then back to results. |
| | | 3 | 5600 | “Six page loads for three things.” | The trail of six pages, one by one. Pages opened: 6. In cart: 3. |
| 6 | It never read your blog | 1 | 5600 | “Best for beginners. Good to know.” | The store's blog post. One sentence gets highlighted. |
| | | 2 | 5400 | “But the blog just said…” | Types “coffee set for beginners”. No results. |
| | | 3 | 5600 | “It never read the blog.” | Blog post says “beginners”; product page doesn't; search reads only that. |
| 7 | The owner can’t see any of it | 1 | 4800 | “Sales, orders, visitors. All here.” | Cut to the store admin. Clicks Reports. |
| | | 2 | 5200 | “But what did they search for?” | Three search reports, all “No data”. |
| | | 3 | 5800 | “I don’t know what I’m missing.” | The film's five searches, each stamped “Not recorded”. Seen by the owner: 0. |

Chapter lengths: 9.6, 16.6, 16.0, 16.0, 15.6, 16.6, 15.8 s.

## Files

- `script.ts`: `CHAPTERS` and `STORE`. Timings, lines, pointer positions, URLs.
- `Screen.tsx`: picks the scene for a chapter and beat.
- `scenes.tsx`: every beat, chapter by chapter.
- `bits.tsx`: the store shell, the search box, cards, counters, typing.
- `film.module.css`: all the looks and all the motion.
- `fonts.ts`: the store's serif.

## Rules it keeps

- Results are staged failures, not from the search engine. Every product,
  name, price and photo is from `src/components/proto/catalog.ts`.
- The store's numbers (orders, counts) are this made-up store's own UI, not
  claims about the world.
- No real brands, no mascot, no Growmerce Agent, no fix.
- Timed CSS runs from a hidden start to the rule's own values, so a beat with
  animation off is still a whole picture.
- Pointer positions were measured from the `data-cursor` element of each beat.
  If a layout changes, measure again.
