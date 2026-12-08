# STATUS

## What was built

A complete static "Free Learning Directory" for families and adult learners who cannot afford paid tutors.

- 28 curated free resources in six categories: tutoring and homework help, reading and literacy, test prep and citizenship, adult learners and college, digital skills and languages, and local help and referrals.
- Every entry lists ages, subjects, platform, account needs, languages, cost label, a concrete first step, and a "good to know" note.
- `index.html` is a searchable, responsive static directory generated from `data/resources.json`.
- `resources.md` is the same directory in Markdown for printing or reading anywhere.
- `planner.html` is a printable study-session planner with goal, warm-up, focus blocks, break plan, understanding check, and reflection.
- `safety.html` is a printable online tutoring safety checklist with before/during/after checks and red flags.
- Four long-form guides in `docs/`: how to use the directory, online tutoring safety, study-session planning, and an adult learner roadmap.
- `scripts/build.js` regenerates the HTML and Markdown from one data file.
- `scripts/verify-links.js` checks local links and, when online, external links. `--offline` mode checks local links only.
- Offline automated tests in `test/directory.test.js` using Node's built-in test runner, with no dependencies.
- MIT LICENSE with the exact line `Copyright (c) 2026 Asdale Dynamics, LLC`.
- README with a Usage section, copy-paste commands, and the Asdale Dynamics, LLC credit.

## How to run it

From the project folder:

```bash
npm test
npm run build
npm run verify-links -- --offline
python3 -m http.server 8000
```

If you are in the parent folder, run `cd free-tutoring-and-homework-help-directory` first.

Open <http://localhost:8000>. To print the planner or safety checklist, open `planner.html` or `safety.html` and use the print button.

To check external links when online:

```bash
npm run verify-links
```

## Verification results

- `npm test`: 15 tests passed, 0 failed, offline. Covers data completeness, generated output, local links, guide length, README usage commands, license line, planner and checklist content, idea and status records, and unfinished-content checks.
- `npm run verify-links -- --offline`: 11 Markdown/HTML files scanned, 100 local links checked, 0 broken, 31 external links found and skipped by design.
- `npm run verify-links`: 31 external links checked, 29 OK, 2 blocked by bot protection (CK-12 and USCIS returned HTTP 403 to the automated request), 0 broken. CK-12 returned 200 with a browser user agent. The USCIS URL was confirmed as the current official study-materials page by a web search; the site blocks automated requests. Both entries are kept with a retry note in the script output.
- Local static server smoke test: `/`, `/planner.html`, `/safety.html`, `/resources.md`, `/assets/style.css`, `/docs/how-to-use-this-directory.md`, and `/LICENSE` all returned HTTP 200.
- HTML structure check: `index.html`, `planner.html`, and `safety.html` parsed with no unclosed or unmatched tags.
- Guide length: about 7,700 words total across four guides, with local cross-links.
- No `.github/workflows` files, no dependencies, no analytics, no accounts, and no personal data collection in the site itself.

## Known gaps

- External services change. Library subscriptions, hours, languages, and free tiers vary by location and can change without notice. The link-check routine catches dead URLs but cannot confirm that a program is still free in every library system.
- The directory is U.S.-focused because it includes 211, USCIS, GED/HiSET, and U.S. hotline numbers. It does not try to cover every country.
- The online link check treats HTTP 401/403/405/429 as "blocked" rather than "broken" because some sites reject automated requests. A human should retry those before removing an entry.
- Search on `index.html` needs JavaScript. The Markdown directory is the no-JavaScript fallback.
- The planner is a printable form; typed entries are not saved after the page is closed.
- The directory does not diagnose learning differences, give legal or immigration advice, or provide medical advice. It points to human professionals when those needs come up.
- External link checking is not part of `npm test` because the test suite is intentionally offline and deterministic. Run `npm run verify-links` separately when online.
