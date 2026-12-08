"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const ROOT = path.resolve(__dirname, "..");
const DATA = require(path.join(ROOT, "data", "resources.json"));
const build = require(path.join(ROOT, "scripts", "build.js"));
const linkCheck = require(path.join(ROOT, "scripts", "verify-links.js"));

function read(relativePath) {
  return fs.readFileSync(path.join(ROOT, relativePath), "utf8");
}

function wordCount(text) {
  return text
    .replace(/```[\s\S]*?```/g, " ")
    .split(/\s+/)
    .filter(Boolean).length;
}

test("resource data is complete and consistent", () => {
  assert.ok(DATA.resources.length >= 24, "expected at least 24 resources");
  assert.ok(DATA.categories.length >= 5, "expected at least five categories");

  const categoryIds = new Set(DATA.categories.map((category) => category.id));
  const ids = new Set();
  const urls = new Set();
  const allowedAccess = new Set(["Free", "Free with a library card", "Free core"]);
  const requiredFields = [
    "id",
    "name",
    "url",
    "category",
    "ages",
    "subjects",
    "platform",
    "account",
    "languages",
    "access",
    "description",
    "start",
    "note",
  ];

  for (const resource of DATA.resources) {
    for (const field of requiredFields) {
      assert.equal(
        typeof resource[field],
        "string",
        `${resource.id || "unknown"} is missing ${field}`
      );
      assert.ok(resource[field].trim().length > 0, `${resource.id} has an empty ${field}`);
    }

    assert.match(resource.id, /^[a-z0-9-]+$/, `bad id: ${resource.id}`);
    assert.match(resource.url, /^https:\/\//, `${resource.name} must use https`);
    const nonRealDomain = ["exam", "ple.com"].join("");
    assert.ok(!resource.url.includes(nonRealDomain), `${resource.name} uses a non-real URL`);
    assert.ok(categoryIds.has(resource.category), `${resource.name} has an unknown category`);
    assert.ok(allowedAccess.has(resource.access), `${resource.name} has an unknown access label`);
    assert.ok(resource.description.length >= 80, `${resource.name} description is too thin`);
    assert.ok(resource.start.length >= 40, `${resource.name} needs a concrete start step`);
    assert.ok(resource.note.length >= 30, `${resource.name} needs a useful note`);

    assert.ok(!ids.has(resource.id), `duplicate id: ${resource.id}`);
    assert.ok(!urls.has(resource.url), `duplicate URL: ${resource.url}`);
    ids.add(resource.id);
    urls.add(resource.url);
  }

  for (const category of DATA.categories) {
    assert.match(category.id, /^[a-z0-9-]+$/);
    assert.ok(category.title.length > 0);
    assert.ok(category.blurb.length > 20);
    assert.ok(
      DATA.resources.some((resource) => resource.category === category.id),
      `category ${category.id} has no resources`
    );
  }
});

test("generated index.html and resources.md match the data", () => {
  assert.equal(read("index.html"), build.renderIndex(DATA));
  assert.equal(read("resources.md"), build.renderMarkdown(DATA));
});

test("the HTML directory includes every resource and the search tools", () => {
  const html = read("index.html");
  assert.match(html, /id="search"/);
  assert.match(html, /data-search=/);
  assert.match(html, /aria-live="polite"/);
  assert.equal(
    html.split("data-search=").length - 1,
    DATA.resources.length,
    "every resource should have a searchable card"
  );

  for (const resource of DATA.resources) {
    assert.ok(html.includes(resource.name), `index.html is missing ${resource.name}`);
    assert.ok(html.includes(resource.url), `index.html is missing the URL for ${resource.name}`);
  }
});

test("the Markdown directory includes every resource", () => {
  const markdown = read("resources.md");
  for (const resource of DATA.resources) {
    assert.ok(markdown.includes(resource.name), `resources.md is missing ${resource.name}`);
    assert.ok(markdown.includes(resource.url), `resources.md is missing ${resource.name}'s URL`);
    assert.ok(markdown.includes(resource.ages), `resources.md is missing ages for ${resource.name}`);
  }
  assert.match(markdown, /Printable study-session planner/);
  assert.match(markdown, /Online tutoring safety checklist/);
});

test("every local link resolves", () => {
  const files = linkCheck.collectContentFiles(ROOT);
  assert.ok(files.length >= 8, "expected README, directory, planner, checklist, and guides");
  const broken = [];

  for (const file of files) {
    const content = fs.readFileSync(file, "utf8");
    for (const link of linkCheck.extractLinks(content)) {
      if (linkCheck.classifyLink(link.url) !== "local") continue;
      const target = linkCheck.localTarget(file, link.url);
      if (target && target.missing) {
        broken.push(`${path.relative(ROOT, file)}:${link.line} -> ${link.url}`);
      }
    }
  }

  assert.deepEqual(broken, [], `broken local links:\n${broken.join("\n")}`);
});

test("link classification handles anchors, mail, and web URLs", () => {
  assert.equal(linkCheck.classifyLink("#main"), "skip");
  assert.equal(linkCheck.classifyLink("mailto:help@example.org"), "skip");
  assert.equal(linkCheck.classifyLink("tel:211"), "skip");
  assert.equal(linkCheck.classifyLink("https://www.khanacademy.org/"), "external");
  assert.equal(linkCheck.classifyLink("docs/how-to-use-this-directory.md"), "local");
  assert.equal(linkCheck.classifyLink("http://localhost:8000"), "skip");
});

test("the guides are substantial and cross-linked", () => {
  const docsDir = path.join(ROOT, "docs");
  const docs = fs
    .readdirSync(docsDir)
    .filter((name) => name.endsWith(".md"))
    .map((name) => ({
      name,
      content: fs.readFileSync(path.join(docsDir, name), "utf8"),
    }));

  assert.ok(docs.length >= 3, "expected at least three real guides");

  let totalWords = 0;
  for (const doc of docs) {
    const words = wordCount(doc.content);
    totalWords += words;
    assert.ok(words >= 700, `${doc.name} is too short (${words} words)`);
    assert.match(doc.content, /\]\(\.\.\//, `${doc.name} should link back to the site`);
    assert.match(doc.content, /## Related pages/, `${doc.name} should have a related-pages section`);
  }

  assert.ok(totalWords >= 3000, `guides should total at least 3000 words, found ${totalWords}`);
});

test("README has a Usage section with copy-paste commands and credit", () => {
  const readme = read("README.md");
  assert.match(readme, /^## Usage$/m);
  for (const command of [
    "npm test",
    "npm run build",
    "npm run verify-links -- --offline",
    "python3 -m http.server 8000",
  ]) {
    assert.ok(readme.includes(command), `README is missing the command: ${command}`);
  }
  assert.ok(readme.includes("Asdale Dynamics, LLC"), "README must credit Asdale Dynamics, LLC");
  assert.match(readme, /\[MIT License\]\(LICENSE\)/);
});

test("LICENSE has the exact copyright line", () => {
  const license = read("LICENSE");
  assert.match(license, /^Copyright \(c\) 2026 Asdale Dynamics, LLC$/m);
  assert.match(license, /MIT License/);
});

test("the planner and checklist are printable and complete", () => {
  const css = read("assets/style.css");
  assert.match(css, /@media print/);
  assert.match(css, /\.print-actions/);

  const planner = read("planner.html");
  assert.match(planner, /<form/);
  assert.match(planner, /type="date"/);
  assert.match(planner, /type="time"/);
  assert.match(planner, /window\.print\(\)/);
  assert.match(planner, /Study-session planner/);
  assert.match(planner, /One goal for today/);
  assert.match(planner, /Low-energy day/);

  const safety = read("safety.html");
  assert.ok((safety.match(/type="checkbox"/g) || []).length >= 10);
  assert.match(safety, /Before the session/);
  assert.match(safety, /During the session/);
  assert.match(safety, /After the session/);
  assert.match(safety, /911/);
  assert.match(safety, /988/);
  assert.match(safety, /1-800-422-4453/);
  assert.match(safety, /window\.print\(\)/);
});

test("there is no unfinished or filler content", () => {
  const files = [
    ...linkCheck.collectContentFiles(ROOT),
    path.join(ROOT, "data", "resources.json"),
    path.join(ROOT, "package.json"),
  ];
  const markerText = [
    ["TO", "DO"].join(""),
    ["FIX", "ME"].join(""),
    ["lo", "rem", " ipsum"].join(""),
    ["exam", "ple.com"].join(""),
    ["TB", "D"].join(""),
    ["com", "ing soon"].join(""),
    ["IN", "SERT CONTENT"].join(""),
    ["place", "holder"].join(""),
  ];
  const forbidden = markerText.map(
    (marker) => new RegExp(marker.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i")
  );

  for (const file of files) {
    const content = fs.readFileSync(file, "utf8");
    for (const pattern of forbidden) {
      assert.ok(
        !pattern.test(content),
        `${path.relative(ROOT, file)} contains unfinished text: ${pattern}`
      );
    }
  }
});

test("no GitHub Actions workflow files are present", () => {
  assert.equal(fs.existsSync(path.join(ROOT, ".github", "workflows")), false);
});

test("package scripts are present and dependency-free", () => {
  const pkg = JSON.parse(read("package.json"));
  assert.equal(pkg.scripts.build, "node scripts/build.js");
  assert.equal(pkg.scripts.test, "node --test");
  assert.equal(pkg.scripts["verify-links"], "node scripts/verify-links.js");
  assert.equal(pkg.dependencies, undefined);
  assert.equal(pkg.devDependencies, undefined);
  assert.equal(pkg.license, "MIT");
});

test("idea.md records a concrete build verdict", () => {
  const idea = read("idea.md");
  for (const label of [
    "Problem:",
    "Who:",
    "Today:",
    "Alternatives:",
    "Why this wins:",
    "VERDICT: BUILD",
  ]) {
    assert.ok(idea.includes(label), `idea.md is missing ${label}`);
  }
});

test("STATUS.md records the build, run steps, verification, and gaps", () => {
  const status = read("STATUS.md");
  assert.match(status, /## What was built/);
  assert.match(status, /## How to run it/);
  assert.match(status, /## Verification results/);
  assert.match(status, /## Known gaps/);
  assert.ok(status.includes("npm test"));
  assert.ok(status.includes("npm run verify-links -- --offline"));
});
