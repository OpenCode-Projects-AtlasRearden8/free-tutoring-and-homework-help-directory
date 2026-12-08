"use strict";

const fs = require("node:fs");
const path = require("node:path");

const ROOT = path.resolve(__dirname, "..");
const DATA_FILE = path.join(ROOT, "data", "resources.json");
const INDEX_FILE = path.join(ROOT, "index.html");
const MARKDOWN_FILE = path.join(ROOT, "resources.md");

function loadResources() {
  return JSON.parse(fs.readFileSync(DATA_FILE, "utf8"));
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => {
    switch (character) {
      case "&":
        return "&amp;";
      case "<":
        return "&lt;";
      case ">":
        return "&gt;";
      case '"':
        return "&quot;";
      default:
        return "&#39;";
    }
  });
}

function formatDate(isoDate) {
  return new Date(`${isoDate}T00:00:00Z`).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

function accessClass(access) {
  const lower = access.toLowerCase();
  if (lower.includes("library")) return "access-library";
  if (lower.includes("core")) return "access-core";
  return "access-free";
}

function searchText(resource) {
  return [
    resource.name,
    resource.ages,
    resource.subjects,
    resource.platform,
    resource.account,
    resource.languages,
    resource.access,
    resource.description,
    resource.note,
  ]
    .join(" ")
    .toLowerCase();
}

function renderCard(resource) {
  return `<article class="resource" data-search="${escapeHtml(searchText(resource))}">
  <div class="resource-head">
    <h3><a href="${escapeHtml(resource.url)}" rel="noopener noreferrer" target="_blank">${escapeHtml(resource.name)}</a></h3>
    <span class="tag ${accessClass(resource.access)}">${escapeHtml(resource.access)}</span>
  </div>
  <p class="description">${escapeHtml(resource.description)}</p>
  <dl class="facts">
    <div><dt>Ages</dt><dd>${escapeHtml(resource.ages)}</dd></div>
    <div><dt>Subjects</dt><dd>${escapeHtml(resource.subjects)}</dd></div>
    <div><dt>Platform</dt><dd>${escapeHtml(resource.platform)}</dd></div>
    <div><dt>Account</dt><dd>${escapeHtml(resource.account)}</dd></div>
    <div><dt>Languages</dt><dd>${escapeHtml(resource.languages)}</dd></div>
  </dl>
  <p class="start"><strong>Start here:</strong> ${escapeHtml(resource.start)}</p>
  <p class="note"><strong>Good to know:</strong> ${escapeHtml(resource.note)}</p>
</article>`;
}

function renderIndex(data) {
  const sections = data.categories
    .map((category) => {
      const resources = data.resources.filter((resource) => resource.category === category.id);
      const cards = resources.map(renderCard).join("\n");
      return `<section class="category" id="${escapeHtml(category.id)}" aria-labelledby="${escapeHtml(category.id)}-title">
  <div class="category-head">
    <h2 id="${escapeHtml(category.id)}-title">${escapeHtml(category.title)}</h2>
    <p>${escapeHtml(category.blurb)}</p>
  </div>
  <div class="cards">
${cards}
  </div>
</section>`;
    })
    .join("\n");

  const reviewed = formatDate(data.updated);
  const total = data.resources.length;

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Free Tutoring &amp; Homework Help Directory</title>
<meta name="description" content="A plain-English directory of genuinely free tutoring, homework help, literacy, and test-prep resources for families and adult learners.">
<link rel="stylesheet" href="assets/style.css">
</head>
<body>
<a class="skip-link" href="#main">Skip to content</a>
<header class="site-header">
  <a class="brand" href="index.html">Free Learning Directory</a>
  <nav aria-label="Main navigation">
    <a href="resources.md">Markdown list</a>
    <a href="planner.html">Study planner</a>
    <a href="safety.html">Online safety</a>
    <a href="docs/how-to-use-this-directory.md">How to use</a>
    <a href="README.md">About</a>
  </nav>
</header>
<main id="main">
  <section class="hero">
    <p class="eyebrow">Free to use · No paid placements</p>
    <h1>Free tutoring, homework help, and learning support</h1>
    <p class="lede">A warm, plain-English list of real free resources for families and adult learners. Every entry says who it is for, what it covers, how to sign in, and what to watch out for. No credit card required to read this page.</p>
    <div class="hero-actions">
      <a class="button" href="#directory">Browse ${total} resources</a>
      <a class="button secondary" href="planner.html">Print a study plan</a>
    </div>
    <p class="small">Last reviewed ${reviewed} · <a href="resources.md">Read the Markdown version</a></p>
  </section>

  <section class="quick-start" aria-labelledby="quick-start-title">
    <h2 id="quick-start-title">Start in four small steps</h2>
    <ol>
      <li><strong>Name the need.</strong> Is it one subject, a test, reading practice, or a whole credential?</li>
      <li><strong>Check your library card first.</strong> Many live tutoring and test-prep services are already paid for by your public library.</li>
      <li><strong>Match the age and device.</strong> Use the labels on each card so you do not waste time on an app your phone cannot run.</li>
      <li><strong>Plan one short session.</strong> Print the <a href="planner.html">study-session planner</a> and review the <a href="safety.html">online safety checklist</a> before a live session.</li>
    </ol>
  </section>

  <section class="directory" id="directory" aria-labelledby="directory-title">
    <div class="directory-head">
      <div>
        <h2 id="directory-title">The directory</h2>
        <p>Search by subject, age, language, or resource name. Everything here is free, though some entries need a library card or a free account.</p>
      </div>
      <div class="search-box">
        <label for="search">Search the directory</label>
        <span class="field-hint" id="search-hint">Try: fractions, Spanish, GED, ages 8</span>
        <input id="search" type="search" aria-describedby="search-hint" autocomplete="off">
        <p class="result-count" id="result-count" aria-live="polite">Showing ${total} of ${total} resources.</p>
      </div>
    </div>
    <noscript><p class="noscript">Search needs JavaScript. You can still read every entry below, or open the <a href="resources.md">Markdown version</a>.</p></noscript>
    <p class="empty" id="empty" hidden>No matches yet. Try a shorter word, or clear the search box.</p>
${sections}
  </section>

  <section class="callout" aria-labelledby="callout-title">
    <h2 id="callout-title">Two tools to keep nearby</h2>
    <p>The <a href="planner.html">printable study-session planner</a> turns a vague worry into a short, doable plan. The <a href="safety.html">online tutoring safety checklist</a> helps you check privacy, payment, and red flags before a live session. Both pages print cleanly on one or two sheets of paper.</p>
    <p>Need the whole directory on paper? Open the <a href="resources.md">Markdown list</a> and print it from your browser or text editor.</p>
  </section>
</main>
<footer class="site-footer">
  <p><strong>Free Learning Directory</strong> is maintained by Asdale Dynamics, LLC. No affiliate links, no paid rankings, and no personal data collection.</p>
  <p>Last reviewed ${reviewed}. Found a broken link? See the link-check routine in the <a href="README.md">README</a>. This directory is education information, not medical, legal, or immigration advice.</p>
  <p>Licensed under the <a href="LICENSE">MIT License</a>.</p>
</footer>
<script>
(function () {
  var input = document.getElementById("search");
  var cards = Array.prototype.slice.call(document.querySelectorAll(".resource"));
  var count = document.getElementById("result-count");
  var empty = document.getElementById("empty");
  if (!input || !cards.length) return;

  function filter() {
    var query = input.value.trim().toLowerCase();
    var visible = 0;
    cards.forEach(function (card) {
      var match = !query || (card.getAttribute("data-search") || "").indexOf(query) !== -1;
      card.hidden = !match;
      if (match) visible += 1;
    });
    count.textContent = "Showing " + visible + " of " + cards.length + " resources.";
    empty.hidden = visible !== 0;
  }

  input.addEventListener("input", filter);
  filter();
}());
</script>
</body>
</html>
`;
}

function renderMarkdown(data) {
  const reviewed = formatDate(data.updated);
  const total = data.resources.length;
  const contents = data.categories
    .map((category) => `- [${category.title}](#${category.id})`)
    .join("\n");

  const sections = data.categories
    .map((category) => {
      const resources = data.resources.filter((resource) => resource.category === category.id);
      const entries = resources
        .map(
          (resource) => `### [${resource.name}](${resource.url})

${resource.description}

- **Ages:** ${resource.ages}
- **Subjects:** ${resource.subjects}
- **Platform:** ${resource.platform}
- **Account:** ${resource.account}
- **Languages:** ${resource.languages}
- **Cost:** ${resource.access}
- **Start here:** ${resource.start}
- **Good to know:** ${resource.note}`
        )
        .join("\n\n");

      return `<a id="${category.id}"></a>

## ${category.title}

${category.blurb}

${entries}`;
    })
    .join("\n\n");

  return `# Free Tutoring, Homework Help & Learning Support

Last reviewed: ${reviewed}. ${total} free resources.

A plain-English directory for families and adult learners who cannot afford paid tutors. Every entry is genuinely free, although some need a public library card or a free account. Entries list ages, subjects, platform, account needs, languages, and a realistic way to start.

**Print or save:** [Printable study-session planner](planner.html) · [Online tutoring safety checklist](safety.html) · [How to use this directory](docs/how-to-use-this-directory.md)

## Contents

${contents}

${sections}

---

Maintained by Asdale Dynamics, LLC. No affiliate links and no paid rankings. Found a broken link? Use the link-check routine in the [README](README.md). This directory is education information, not medical, legal, or immigration advice.
`;
}

function writeOutputs() {
  const data = loadResources();
  fs.writeFileSync(INDEX_FILE, renderIndex(data));
  fs.writeFileSync(MARKDOWN_FILE, renderMarkdown(data));
  console.log(`Built index.html and resources.md with ${data.resources.length} resources.`);
}

if (require.main === module) {
  writeOutputs();
}

module.exports = {
  loadResources,
  renderIndex,
  renderMarkdown,
  writeOutputs,
};
