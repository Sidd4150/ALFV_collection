# Amazon LP Interview Prep — Sid Shakya

**Onsite:** Monday, July 20, 2026 — Amazon EPA (East Palo Alto) office
**Format:** 2–3 rounds, each ~half coding / half LP questions. One interviewer is likely a Bar Raiser. Expect 2 LP stories per interviewer with drill-down follow-ups ("what was the metric?", "what would you do differently?").

---

## The Two Projects

### ALFV Collection (solo, production side project)

Full-stack web app for anime figure collectors: catalog of S.H. Figuarts figures, user accounts, collection tracking (owned/wishlist/for-sale), and **live market pricing**. Scrapes eBay sold listings (Apify + Playwright/cheerio), stores every sale, and computes market price with a custom weighted algorithm. Snapshots feed price-history charts. Admin panel, user-submission + approval workflow, feedback system, YouTube data pipeline that seeded the catalog.

**Stack:** Next.js 15 / React 19 / Prisma 7 / Postgres (Supabase) / Tailwind 4, deployed on Vercel.

### SpotDrop (team of 3, real startup client)

Fall 2025 (Sep–Dec), 3-person USF team under a signed Statement of Work with SpotDrop, a startup helping fitness studios fill last-minute class spots. Inherited their existing Laravel + Flutter codebase, worked weekly sprints with the founders, delivered an MVP across three dated milestones: booking-provider API integrations (Momence/Vagaro/Mindbody), AI event scraper + admin dashboard, UI/analytics improvements — with GitHub Actions CI and test documentation as contract deliverables.

**My contributions:** AI calendar recommendation feature (Google Calendar API + OpenAI — tells users which events fit their schedule), served via FastAPI and deployed the backend, integrated scraper output into persisted Postgres, added lat/long to schema to put events on the app map, built WIP event chatbot, learned Flutter from zero, prototyped a React Native alternative frontend.

---

## How to Split the Loop

- **SpotDrop → people LPs:** Earn Trust, Learn and Be Curious, Disagree & Commit, Deliver Results (real humans, deadlines, a client).
- **ALFV → solo-technical LPs:** Invent and Simplify (pricing algorithm), Frugality (image-optimization cut), Customer Obsession (feedback-driven iteration), Dive Deep (scraper), Ownership (CVE patching, full lifecycle).

That's 8+ distinct stories across two projects — a full loop without repeating.

> ⚠️ Don't use one project for every LP in a single loop — it looks thin. Lead with the pricing algorithm (Invent & Simplify) and the image-optimization cost cut (Frugality) as the most distinctive.

---

## ALFV Stories

### Invent and Simplify — the pricing algorithm ⭐ anchor story

- **S:** Built a collectibles platform where the core value was showing collectors what their figures are worth, based on scraped eBay sold listings.
- **T:** A naive average was badly wrong — sold data is polluted by damaged items, bundles, and stale sales, so prices swung wildly between scrapes.
- **A:** Designed a weighted model: filtered out "for parts" conditions, used the median as an anchor, applied exponential recency decay (~180-day scale), and — the key insight — penalized below-median outliers ~2x harder than above-median ones, because lowball sales (damaged/incomplete items) are far more common than legitimately high ones. Snapshotted the computed price on every scrape to build history.
- **R:** Stable price estimates that matched what collectors reported paying; powered price-history charts. *(Fill in: # of figures tracked, # of sales records.)*

### Frugality / Dive Deep — killing the image bill ⭐ anchor story

- **S:** Deployed on Vercel, which charges per image transformation; a catalog site is nearly all images, so costs scaled with traffic, not value.
- **T:** Keep image quality and load speed without the per-request optimization fees.
- **A:** Dropped Vercel's image optimization entirely and built a one-time preprocessing pipeline with sharp — resized and compressed every catalog image at ingest, wrote a migration script for existing images.
- **R:** Recurring per-request cost went to zero with no visible quality loss. *(Fill in: rough before/after cost or image count.)*

### Customer Obsession — feedback-driven iteration

Built for a real collector pain point ("what is my collection worth?"). Shipped an MVP, then added feedback channels and let user friction drive the roadmap: feedback page + "report missing figure" feature, user submission flow so collectors can add figures I missed, batch add/remove after realizing one-by-one was tedious, scroll restoration so browsing doesn't lose your place, 3rd-party figure toggles.

### Dive Deep — the eBay scraper

Parsing eBay's messy HTML: price ranges ("$40 to $50" → take lower), normalizing conditions ("Open Box"/"Pre-owned" → my taxonomy), deduping via `externalId` unique constraint so re-scrapes don't double-count. Also the deploy debugging saga: Railway → Vercel, swc binary issues, Next version downgrade for compatibility, prerender/dynamic-route errors — kept digging until root cause.

### Ownership — full lifecycle

Own everything: schema design, data ingestion (YouTube pipeline to bootstrap the catalog), scraping, pricing logic, auth, admin tooling, deployment, and security patching — fixed React Server Components CVEs after shipping, secured the cron endpoint with a bearer secret. Maintain the thing, not just build it.

### Deliver Results

Initial commit → MVP → deployed, live product with analytics, real users submitting feedback and figures. Shipped an imperfect MVP and iterated rather than polishing forever.

### Bias for Action / Learn and Be Curious (backup)

Adopted brand-new versions (Prisma 7, React 19, Tailwind 4, Next 15). Built two scraping approaches (own Playwright scraper *and* Apify) and kept what worked. Learned pricing/statistics concepts on the fly.

---

## SpotDrop Stories

### Earn Trust — reporting blockers honestly to a client ⭐

Oct 1: my frontend wouldn't run. Instead of hiding it, I flagged it in standup and contacted the sponsor's lead technical person; by next scrum I had the whole app hosted locally. Also openly wrote "I'm having trouble understanding how the model works" in a shared doc — admitting confusion early to a client team.
**Frame:** consistent weekly communication with a real client, surfacing bad news immediately, asking for help before losing a sprint to it.

### Insist on High Standards / Invent and Simplify — the POST→GET refactor ⭐

`schedule_fit` originally shipped every event over the API in a POST body. I recognized this was slow and fragile, and redesigned it so FastAPI queries Postgres directly — smaller payloads, faster responses, one source of truth. Nobody asked me to; the feature already "worked." Raising the bar on my own shipped code.

### Dive Deep — database persistence bug with Neuer

Nov 11: hopped on a call and debugged for hours to get the scraper writing into the persisted Postgres DB.
**⚠️ PREP TASK:** reconstruct the actual root cause before Monday (connection config? schema mismatch? transaction handling?). The follow-up question WILL be "what was the root cause?"

### Learn and Be Curious — Flutter from zero

Never touched Flutter or Dart. Did the tutorials, read their frontend, and within weeks was shipping integrated features into a production codebase. Bonus: learned OpenAI + Google Calendar APIs from scratch to build the recommender.

### Bias for Action → Disagree & Commit — the React Native prototype

Built an unsolicited React Native version of the frontend to show the sponsors an alternative, and used it to test my FastAPI endpoints before the Flutter integration existed. **Confirmed:** the midterm demo ran on this prototype and the sponsor liked it enough to say he'd implement the feature. The app stayed on Flutter and I went deep on Flutter anyway → Disagree & Commit shape: advocated with a working prototype, they decided, I committed fully.
**⚠️ PREP TASK:** be precise about what the sponsor said he'd implement (the calendar feature vs. the RN frontend) — follow-ups will probe.

### Deliver Results / Ownership — shipping to a contract

Three dated milestones (Oct 12, Nov 12, Dec 12), weekly sponsor check-ins, midterm and final presentations, final MVP handoff with CI, tests, and documentation. Deployed the backend, unblocked teammates (helped Neuer get his environment running twice), demoed to the client.

---

## Rehearsed STAR Answers (full scripts)

### "Tell me about a time you changed your approach to avoid missing a deadline" ⭐

*The midterm demo — Flutter integration was too slow, so I decoupled behind FastAPI.*

- **S:** On a client project for a startup, my feature was an AI calendar recommender — it checks a user's Google Calendar and tells them which last-minute class openings actually fit their schedule. It had to be demoed at our midterm presentation to the sponsors, which lined up with our first contractual milestone (Oct 12).
- **T:** My original plan was to integrate it directly into their production Flutter app. But I was new to Flutter, I'd already lost time just getting their frontend running locally, and about a week out it was clear full integration wouldn't be stable by the deadline.
- **A:** Instead of pushing harder on the risky path, I changed the architecture. I decoupled the feature from the frontend entirely — wrapped the recommender in a FastAPI endpoint so the logic could be finished and tested independently of the Flutter learning curve. To prove it end-to-end, I built a minimal throwaway frontend whose only job was to call the endpoint and show results — real calendar auth, real recommendation logic, real API response, not a mockup.
- **R:** We demoed the working feature on the React Native prototype, on time — and the sponsor liked it enough to say he'd implement it. The workaround outlived the deadline: the API-first pattern became how our team shipped every feature after that — we stood up a shared FastAPI backend for all features, and I integrated the recommender into the real Flutter app afterward, properly. (Later improved the endpoint itself: POST-with-all-events → GET querying Postgres directly.)

**Why it works:** change of *approach* under pressure, not more hours or a quality slip. Risk spotted a week out, change was architectural not a hack, demo was real end-to-end, sponsor validated it — and the workaround became the better long-term design. Land that last beat.

**⚠️ Nail down:** how many days before the presentation I made the call.

### "Tell me about a time you saw an issue your team could face and proactively mitigated it" ⭐

*Everything worked on three laptops — I took on hosting the shared backend before final delivery could blow up.*

- **S:** The three of us were building separate features — AI scraper, recommender, profile/preferences — all against a FastAPI backend we each ran locally, with data in local databases. Individually, everything "worked."
- **T:** Nobody had been assigned deployment. But our final deliverable wasn't three laptops — it was a working MVP the client could run. Waiting until the last sprint to deploy meant discovering every integration problem at once: config differences, DB connections, features silently depending on someone's local state. I'd seen a preview of this when just getting the app running locally took me a week and help from the sponsor's tech lead.
- **A:** I raised it in standup and took ownership ahead of need. Got our FastAPI backend hosted while features were still in development, so every new feature integrated against the deployed environment instead of a laptop. Then, seeing the scraper still wrote to non-persisted storage (data vanished, couldn't be shared across features), I got on a call with my teammate and we debugged for hours until the scraper wrote into the hosted, persisted Postgres that everything else read from.
- **R:** By the final milestone, deployment wasn't a scramble — features went from "done locally" to "working deployed" as they were finished, and integration bugs surfaced one at a time instead of all in the last week. The client got a handoff that ran without us in the room.

**Why it works:** Ownership + Bias for Action — acting on a *future* problem that wasn't my assignment. The load-bearing line is from my own scrum note: *"so once our features are deployed they will work"* — proves the motivation was anticipatory, not reactive. Say a version of that sentence.

**⚠️ Nail down:** (1) where it was hosted (Railway/Render/Fly/VPS — "somewhere" won't survive a follow-up); (2) one specific bug that surfaced early because of deployed-first integration; (3) whether I raised it in standup or quietly did it — "how did your team react?" is a standard follow-up.

### "Tell me about a time you made a mistake" ⭐ (Earn Trust — designated answer)

*Live-stream roster mix-up — the fix was upstream process, not "being more careful."*

- **S:** I ran live graphics for my school's sports broadcasts — pushing scoreboards and rosters to the stream and coordinating with the commentators in real time.
- **T:** For baseball games, coaches deliberately hold their lineups until ~15 minutes before first pitch so opponents can't see them early. That meant building both teams' roster graphics in a rush window, right as everything else was going live.
- **A (the mistake):** One game, in that rush, I entered players in the wrong order. I caught it on air — heard the commentators hesitate as they read, realized the graphic didn't match their sheet, and pulled it within seconds so they could continue clean off their own notes.
- **A (the fix):** Afterward I didn't just resolve to be more careful — the real problem was the 15-minute window, and being careful doesn't scale under that pressure. I raised it with my boss, got the direct contact for the person who distributes rosters, and started messaging him an hour before every game. The coaches' secrecy concern was about the *public* stream, not about me having the sheet early — so there was no reason for graphics to be inside that crunch.
- **R:** From then on I had rosters with time to build and cross-check against the commentators' sheets before going live. The mistake never recurred, and the earlier-delivery arrangement became the standard workflow, not just mine.

**Lesson (say this, NOT "attention to detail"):** Under time pressure, attention is not a safeguard — process is. When I make a mistake now, my first question isn't "how do I try harder," it's "what upstream condition made this error likely, and can I change it?"

**Bonus beat (don't skip):** caught the error from an *audio cue* while multitasking and recovered on a live stream in seconds — composure under pressure, worth one sentence.

**⚠️ Follow-ups to have one-liners for:**
1. *"What if the roster guy didn't respond an hour early?"* — fallback beat: pre-built templates with jersey numbers/returning players so only batting order needed filling in the crunch (if true).
2. *"How did your boss/commentators react?"* — owning it out loud ("that was my error, here's how I'm preventing it") is an Earn Trust beat — include if it happened.

### "Tell me about a difficult problem you solved" ⭐ — the AI scraper cost pivot (Frugality / Invent & Simplify / Dive Deep)

*Killed my own approach two weeks in: LLM does only what it's uniquely good at.*

- **S:** On SpotDrop, a core deliverable was an AI scraper that auto-curates local SF events into the app.
- **T:** The pure-LLM approach — having the AI read pages and extract events end-to-end — was burning API costs fast, and two weeks of our limited project time had already gone into it. A startup client can't run a feature whose unit economics don't work.
- **A:** Instead of optimizing prompts around the edges, I stepped back and asked what the LLM was actually *uniquely* needed for. Answer: not fetching or parsing — conventional scraping does that for free — but normalizing messy, inconsistent event data into our database schema. So we rebuilt: Playwright handles the scraping, and the AI only cleans and structures the extracted data into schema format.
- **R:** Same output quality at a fraction of the API cost, and the scraper became viable to run regularly. Cutting losses on my own two-week-old approach instead of defending it was the hard part — sunk cost is real when it's your code.

**Why it works:** cost-engineering instinct (use the expensive tool only where it's irreplaceable) + willingness to kill your own work. Very Amazon.
**⚠️ Nail down:** rough cost numbers if possible (per-run cost before vs. after, even estimates).

### "Tell me about a time you took on something outside your responsibility" ⭐ — the TD broadcast takeover (Ownership / Above & Beyond)

- **S:** At my school's live sports broadcast job, I was the dedicated graphics lead — responsible for pushing fast, accurate graphics to the live stream.
- **T:** Mid-broadcast, the commentators' mic failed and the field crew couldn't diagnose it. The Technical Director — the person running the whole broadcast — had to go down and fix it himself. That left the stream with nobody at the helm.
- **A:** I'd been there long enough to know how the broadcast ran end-to-end, so I volunteered to cover the TD role while still doing my own: switching camera angles, directing the camera operators, and pushing graphics simultaneously.
- **R:** The stream ran smoothly the entire time he was gone — viewers never noticed. Handling two roles live, with no rehearsal, because the alternative was a visibly broken broadcast.

### "Tell me about a project where you put the customer first" — Cyncer (Customer Obsession / Ownership-initiative)

- **S:** My dad sells on multiple platforms — Etsy, Faire, eBay, Amazon — and I watched him juggle a separate dashboard for each one just to see his orders.
- **T:** Nobody asked me to fix it. I decided to build him one unified dashboard: all orders, revenue, and platform counts in one place.
- **A:** Built it with Next.js/TypeScript/Prisma/Postgres; shipped V1 with live Etsy OAuth order sync and auth. Currently adding the other platforms, including the Amazon Selling Partner API, plus inventory management that pushes stock updates back to every platform.
- **R:** A real user (who tells me exactly what's wrong with it over dinner). The customer-feedback loop doesn't get tighter than that.

### "Tell me about a time you couldn't meet customer demand" — the chatbot prototype (SpotDrop)

- **S/T:** Late in the SpotDrop project, the sponsor brought up a brand-new request: a chatbot letting users ask questions about events in the app. There wasn't time left to build it fully functional alongside our committed deliverables.
- **A:** Rather than say no — or overpromise — I scoped it honestly: built a working prototype on the OpenAI API that could answer event questions, told the sponsor exactly what it could and couldn't do (the prompt needed work; it wasn't production-smart yet), and documented it for handoff.
- **R:** The sponsor got a demonstrable starting point instead of nothing or a broken promise. Managing scope honestly beats heroically missing.

### "Tell me about a difficult customer situation" — the projector workaround (events job)

- **S/T:** At my events-management job we set up tables and A/V and welcome guests. A guest speaker's slides were projecting cut off at the edges. I troubleshot for a while, called my boss — no fix. The speaker was getting visibly frustrated as his start time approached.
- **A:** Instead of continuing to fight the display settings, I changed the format: exported his Google Slides as a PDF and projected that, which rendered without cutoff.
- **R:** Not a perfect fix, but his work displayed properly and he presented satisfied. Lesson: when the clock matters, a working alternative now beats a root-cause fix later — fix the root cause after the event.

### "What's your biggest weakness?" — asking for help (near-verbatim, keep it)

Asking for help — and being embarrassed about not knowing things. Before junior year most of my projects were solo, so I never built the muscle. Once I started working on teams I realized how much it was costing me — and honestly, having AI to ask makes avoiding humans even easier, but a real person teaches you more. So I've been deliberately practicing it. Example: volunteering at Open Supply Hub, I was stuck on local dev setup. Old me would've ground on it alone for days. I asked a team member; we hopped on a Zoom, he ironed out my questions — and within 10 minutes of the call ending, my environment worked.
**Why it works:** real weakness, real cost, deliberate practice, concrete recent example with a fast payoff.

### "Walk me through a project from design to delivery" — rent prediction (Deliver Results)

- **S/T:** Built a full ML product predicting SF rental prices plus investment ROI analysis.
- **A:** Owned every stage: collected ~800 listings via a Zillow scraper, cleaned and explored the data (EDA), trained and compared models — Gradient Boosting won at ~81% accuracy — then served the trained model behind a Flask API with a React frontend (map-based address selection, full cash-flow analysis: mortgage P&I, SF property tax, vacancy loss, cash-on-cash return).
- **R:** End-to-end: raw scraped data → trained model → deployed API → interactive product. Not a notebook that stops at accuracy metrics.

### "How do you learn a new technology fast?" — Flutter + Laravel in a week (Learn & Be Curious)

- **S/T:** SpotDrop's codebase was Laravel (PHP backend) and Flutter (Dart frontend) — I'd used neither.
- **A:** Official docs first for the mental model, targeted YouTube for the patterns I needed, AI as an on-demand explainer for the sponsor's existing code. Wrote real code within the first week.
- **R:** Shipped a working Google Calendar sync feature in week two, inside their production codebase.
- **⚠️ Say the names right: LARAVEL (PHP backend) and FLUTTER (Dart frontend).** Getting the name wrong kills the story.

### "Tell me about a time you disagreed with someone senior" ⭐ — chatbot scope pushback (Have Backbone / Disagree & Commit)

*Same event as the "couldn't meet customer demand" story — different emphasis. Never use both in the same round.*

- **S:** Second-to-last week of the SpotDrop project — everything converging: features to polish, final presentation, contract deliverables, finals in other classes.
- **T:** In our weekly check-in, the sponsor asked for a brand-new feature: a chatbot for asking questions about events. Roughly two weeks left.
- **A:** I disagreed that it was doable and said so directly rather than nodding along and under-delivering later. Laid out the reality: remaining committed deliverables + time left meant a production chatbot would either fail or cannibalize what he'd already been promised. Didn't stop at "no" — proposed what *was* achievable: a working OpenAI-API prototype that answers event questions and gives his team a real starting point. Then built it.
- **R:** Sponsor got a demonstrable chatbot in the final presentation instead of a broken promise or nothing; committed deliverables shipped complete; relationship stayed intact.
- **Kicker line:** "I'd rather renegotiate scope honestly than fail silently."

**⚠️ Facts still to recall:** (1) how the sponsor reacted in the moment; (2) was it me alone or the team with me as the voice (don't claim solo credit for a group call); (3) answer to "what if he insisted?" → suggested: make the tradeoff his decision — "which committed deliverable should we drop?"

### "Tell me about difficult feedback you received" ⭐ — capstone C → A (Earn Trust / Learn & Be Curious)

- **S:** Senior capstone midterm presentation — a progress check in front of our professor.
- **T:** Blunt, public feedback: my architecture diagram wasn't detailed enough, and the presentation had no story selling why the project mattered. Midterm grade: **C**. The final was the biggest assessment left — same critiques couldn't land twice.
- **A:** Treated the feedback as a spec, not an insult. Booked a separate meeting with the professor to ask specifically what the diagram lacked (went back to the source instead of guessing); asked our manager how he'd structure architecture diagrams professionally; rebuilt the diagram from scratch; crafted an actual narrative for the final — problem-first framing with concrete examples, not a feature list.
- **R:** Professor explicitly called out the improvement at the final; class grade went **C → A**. Lesson: when feedback is vague or hard to hear, go back to the person and ask what good looks like — it turns criticism into a checklist.
- **Coherence bonus:** this is the "asking for help" weakness showing up as a strength — same growth arc, different story.

**⚠️ Follow-up one-liners to prep:** (1) what *specifically* was missing from the diagram (data flow? component boundaries? where third-party APIs sat?); (2) the one-sentence version of the story we crafted (e.g., studio owner with empty last-minute spots); (3) one honest beat about how the public criticism felt; (4) ownership: claim the diagram + the follow-up meetings, credit the team for the rest.

---

## Question → Story Map

**Prep stories, not questions.** Any LP question maps to one of ~12 stories. Know the stories cold; route questions to them live.

| Question cluster | Lead story | Backup |
|---|---|---|
| Improved customer experience / customer first / measurable impact | ALFV (pricing + feedback-driven iteration) | Cyncer |
| Difficult customer | Projector PDF workaround | Chatbot prototype |
| Couldn't meet customer demand | Chatbot prototype | — |
| Initiative without being asked / outside my responsibility | TD broadcast takeover | Proactive backend hosting; Cyncer |
| Mistake | Roster mix-up (designated) | — |
| Difficult problem / hardest technical challenge | AI scraper cost pivot | ALFV pricing algorithm |
| Hardest bug | SpotDrop persistence debug (**NOT CORS**) | — |
| Changed approach for a deadline | Midterm FastAPI/RN pivot | — |
| Saw a future team issue, mitigated proactively | Backend hosting + persisted DB | — |
| Design → delivery / oversee implementation | Rent prediction | ALFV |
| Biggest technical accomplishment / knocked it out of the park | ALFV (domain, hosted, real users) | Rent prediction |
| Incomplete data / no data | ALFV market price from raw eBay sales | Rent prediction |
| Fast learning / new technology | Flutter + Laravel in a week | Go/ChromaDB chatbot |
| Weakness | Asking for help (OSH example) | — |
| Frugality | ALFV image bill | AI scraper cost pivot |
| Disagreement / backbone | Chatbot scope pushback | RN vs Flutter (only if honest) |
| Difficult feedback received | Capstone C → A | — |

**Collision rule:** ALFV can lead multiple clusters but never twice *in the same round*. If ALFV already came up, route to the backup column.

## Do NOT Say (fixes before Monday)

1. **"Larvell" → LARAVEL.** Laravel = PHP backend framework; Flutter = Dart frontend framework. Drill until automatic.
2. **CORS is not your "hardest bug."** Every junior says CORS; it signals shallow debugging. Use the SpotDrop persistence debug instead.
3. **No platitude answers to "how do you..." questions.** "Build strong communication" dies to the follow-up "give me an example." Attach a real instance to: earning trust (OSH / SpotDrop weekly client comms), handling negative feedback, the late-coworker hypothetical (answer: talk 1:1 first, assume good reasons, then adjust — with a real parallel if one exists).
4. **"How would you improve Amazon.com?" needs one sharp pitch.** Suggested (ties to Cyncer): a cost/margin analyzer for third-party sellers — surface true per-item profitability (fees, shipping, returns) so heavy sellers budget instead of overspending. Know 2–3 sentences cold.
5. **"I learned to pay more attention to detail" is banned** as a lesson. Lessons are process changes.
6. Cut or clarify before using: "2–4 hours to upload feedback" fragment, "Dreamable?" reference — neither is currently a story.

---

## Prep Checklist (before Monday)

- [ ] **Pull real numbers from ALFV DB:** # users, # figures, # price-sale rows, image count / est. $ saved. Numbers turn "side project" into "product I operate."
- [ ] **Reconstruct the root cause** of the SpotDrop persistence bug.
- [ ] **Decide the honest ending** of the React Native story.
- [ ] **Recall where the FastAPI backend was hosted** + one specific bug that deployed-first integration caught early.
- [ ] **Recall how many days out** I made the midterm pivot call. *(Resolved: demo ran on the RN prototype; sponsor liked it and said he'd implement it.)*
- [ ] **Drill the names: LARAVEL (PHP backend), FLUTTER (Dart frontend).**
- [ ] **Attach real examples to the Earn Trust "how do you" answers** (trust-building, negative feedback, late coworker).
- [ ] **Memorize the "improve Amazon.com" pitch** (seller cost/margin analyzer — 2–3 sentences).
- [ ] **Rough cost numbers for the AI scraper pivot** (per-run before vs. after, even estimates).
- [ ] **Chatbot pushback facts:** sponsor's reaction, solo vs. team voice, "what if he insisted" answer.
- [ ] **Capstone feedback one-liners:** what the diagram lacked, the one-sentence story, honest feeling beat.
- [ ] **Collision watch:** chatbot event now backs TWO clusters (backbone + couldn't-meet-demand) — never both in one round.
- [ ] **Find a conflict story** for Have Backbone / Disagree & Commit that involves real disagreement — if the RN story doesn't fit, pull from a class project, job, or team experience.
- [ ] **LeetCode (Wed–Fri):** 3–4 mediums/day, out loud, timed 20–25 min. Prioritize graphs (BFS/DFS), trees, hashmaps, sliding window, intervals. Amazon loves graph problems and LRU-cache-shaped "design a class" questions. Talking through the approach before coding is graded.
- [ ] **Saturday:** lock in 6–8 STAR stories covering the common clusters. Rehearse out loud.
- [ ] **Sunday:** rest. One light problem, reread stories, prep 2–3 questions to ask each interviewer.

## Interview Mechanics Reminders

- Talk through your approach **before** coding; clean working code beats clever code.
- Every story needs a metric or concrete result — vague answers fail.
- Expect drill-downs: "why?", "what was the tradeoff?", "what would you do differently?" — "I don't remember" kills an otherwise great answer.
- Different LPs per round; have backups ready so you never reuse a story in the same loop.
