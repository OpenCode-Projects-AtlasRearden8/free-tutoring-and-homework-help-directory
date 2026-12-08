# Free Tutoring & Homework Help Directory

A warm, plain-English directory of genuinely free tutoring, homework help, literacy, and test-prep resources for families and adult learners who cannot afford paid tutors.

Every entry lists ages, subjects, platform, account needs, languages, and a realistic way to start. The project also includes a printable study-session planner, an online tutoring safety checklist, and a link-check routine that keeps the directory honest.

Built and maintained by **Asdale Dynamics, LLC**.

## What is inside

- `index.html` - the searchable static directory, generated from `data/resources.json`
- `resources.md` - the same directory in Markdown for printing or reading anywhere
- `planner.html` - a printable study-session planner with print-friendly styling
- `safety.html` - a printable online tutoring safety checklist
- `docs/` - four longer guides: how to use the directory, online safety, study planning, and an adult learner roadmap
- `data/resources.json` - the single source of truth for every resource entry
- `scripts/build.js` - regenerates `index.html` and `resources.md` from the data file
- `scripts/verify-links.js` - checks local links and, when online, external links
- `test/directory.test.js` - offline tests for content, links, word counts, and build output

## Who it is for

- Families who cannot afford $40 to $80 an hour for a private tutor.
- Adult learners working toward a GED, HiSET, college class, English practice, or a better job.
- Teens studying without asking a parent for money.
- Librarians, volunteers, and neighbors who help others find free learning support.

This is education information, not medical, legal, or immigration advice. See the safety notes in the guides for situations that need a professional.

## Usage

The project has no runtime dependencies. You need Node.js 18 or newer for the build and tests. All commands below are run from the project folder.

### Preview the site locally

```bash
python3 -m http.server 8000
```

Open <http://localhost:8000> in a browser. To stop the server, press `Ctrl+C`. If you are in the parent folder, run `cd free-tutoring-and-homework-help-directory` first.

If you do not have Python, you can open `index.html` directly in a browser. The search works offline, and all styling is local.

### Run the automated tests

```bash
npm test
```

The tests run offline with Node's built-in test runner. They check that every resource has complete fields, that local links resolve, that the generated files match the data, that the guides have enough substance, and that the README and license include the required credit.

### Verify links

Check local links only, without using the network:

```bash
npm run verify-links -- --offline
```

Check local and external links when you are online:

```bash
npm run verify-links
```

The external check asks each website for a response. Some sites block automated requests or are briefly down; the script reports those separately so you can retry before removing an entry.

### Rebuild the directory after editing

Edit `data/resources.json`, then run:

```bash
npm run build
```

This regenerates `index.html` and `resources.md`. Commit both generated files with the data change so the site and the Markdown list stay in sync.

### Print the planner or checklist

Open `planner.html` or `safety.html` in a browser and press the print button (or use the browser's Print command). Both pages are designed for standard letter paper and print without the site navigation. The planner can be typed into first or printed blank and filled in by hand.

## How the directory is organized

Resources are grouped into six categories:

1. Tutoring & homework help
2. Reading & literacy
3. Test prep & citizenship
4. Adult learners & college
5. Digital skills & languages
6. Local help & referrals

Each entry answers the same questions:

- **Ages** - who the resource is designed for.
- **Subjects** - what it covers.
- **Platform** - website, app, phone, or library portal.
- **Account** - whether a library card or free account is needed.
- **Languages** - what is available, with a note when it varies.
- **Cost** - free, free with a library card, or free core.
- **Start here** - one concrete first action.
- **Good to know** - the catch, the limit, or a safety note.

No company paid to be listed, and there are no affiliate links.

## Adding or updating a resource

1. Open `data/resources.json`.
2. Add an object with the existing fields: `id`, `name`, `url`, `category`, `ages`, `subjects`, `platform`, `account`, `languages`, `access`, `description`, `start`, and `note`.
3. Use an `https://` URL and the correct category id.
4. Run `npm run build`.
5. Run `npm test` and `npm run verify-links -- --offline`.
6. Update the `updated` date in the JSON file.
7. Commit the data file and both generated files together.

Keep the writing warm and specific. Avoid vague claims such as "the best" or "guaranteed." If a resource is only free through a library, say so. If a free tier has ads or paid extras, say so.

## Quality checks

The repository is set up so a broken change is caught before publishing:

- `npm test` validates the data, the generated output, local links, document length, the README usage section, and the exact license line.
- `npm run verify-links -- --offline` is a second local-link pass with a human-readable report.
- `npm run build` is deterministic, so the generated HTML and Markdown can be compared in tests.
- The guides are long-form and cross-linked so a reader can move from a first question to a practical plan.

## Safety and privacy

The directory does not collect personal data, require sign-in, or include analytics. External resources have their own privacy rules, which are summarized in the safety guide. Before a child joins a live tutoring session, use the printable checklist. If a child is in immediate danger, call 911.

## License and credit

Released under the [MIT License](LICENSE).

Copyright (c) 2026 Asdale Dynamics, LLC.

The directory, planner, safety checklist, and guides are maintained by Asdale Dynamics, LLC. Please keep the credit when you share or adapt the work.
