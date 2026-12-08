"use strict";

const fs = require("node:fs");
const path = require("node:path");

const ROOT = path.resolve(__dirname, "..");
const SKIP_DIRS = new Set([".git", ".github", "node_modules", "test", "scripts", "data"]);
const LINK_PATTERN = /!?\[[^\]]*\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g;
const HREF_PATTERN = /\b(?:href|src)\s*=\s*["']([^"']+)["']/gi;

function collectContentFiles(directory, files = []) {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    if (entry.name === ".git") continue;
    const fullPath = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      if (SKIP_DIRS.has(entry.name)) continue;
      collectContentFiles(fullPath, files);
    } else if (/\.(md|html)$/i.test(entry.name)) {
      files.push(fullPath);
    }
  }
  return files;
}

function extractLinks(content) {
  const links = [];
  const seen = new Set();

  function add(rawUrl, index) {
    const url = rawUrl.trim();
    const key = `${index}:${url}`;
    if (!url || seen.has(key)) return;
    seen.add(key);
    links.push({
      url,
      line: content.slice(0, index).split("\n").length,
    });
  }

  for (const match of content.matchAll(LINK_PATTERN)) {
    add(match[1], match.index);
  }
  for (const match of content.matchAll(HREF_PATTERN)) {
    add(match[1], match.index);
  }

  return links;
}

function classifyLink(url) {
  const lower = url.toLowerCase();
  if (
    lower.startsWith("#") ||
    lower.startsWith("mailto:") ||
    lower.startsWith("tel:") ||
    lower.startsWith("javascript:") ||
    lower.startsWith("data:")
  ) {
    return "skip";
  }
  if (lower.startsWith("http://") || lower.startsWith("https://") || lower.startsWith("//")) {
    if (lower.includes("localhost") || lower.includes("127.0.0.1")) return "skip";
    return "external";
  }
  return "local";
}

function localTarget(file, url) {
  const withoutAnchor = url.split("#")[0].split("?")[0];
  if (!withoutAnchor) return null;
  let decoded = withoutAnchor;
  try {
    decoded = decodeURIComponent(withoutAnchor);
  } catch {
    return { missing: true, target: withoutAnchor };
  }
  const target = path.resolve(path.dirname(file), decoded);
  return { missing: !fs.existsSync(target), target };
}

async function checkExternal(url) {
  const requestUrl = url.startsWith("//") ? `https:${url}` : url;
  const options = {
    method: "HEAD",
    redirect: "follow",
    signal: AbortSignal.timeout(15000),
    headers: {
      "user-agent": "FreeLearningDirectoryLinkCheck/1.0 (+local static site)",
    },
  };

  try {
    let response = await fetch(requestUrl, options);
    if (!response.ok) {
      response = await fetch(requestUrl, { ...options, method: "GET" });
    }
    if (response.ok) return { status: "ok", code: response.status };
    if ([401, 403, 405, 429].includes(response.status)) {
      return { status: "blocked", code: response.status };
    }
    return { status: "broken", code: response.status };
  } catch (error) {
    return { status: "broken", code: error.name === "TimeoutError" ? "timeout" : "network error" };
  }
}

async function run() {
  const offline = process.argv.includes("--offline");
  const files = collectContentFiles(ROOT);
  const localLinks = [];
  const externalLinks = new Map();

  for (const file of files) {
    const content = fs.readFileSync(file, "utf8");
    for (const link of extractLinks(content)) {
      const kind = classifyLink(link.url);
      if (kind === "local") {
        const result = localTarget(file, link.url);
        if (result) {
          localLinks.push({
            file: path.relative(ROOT, file),
            line: link.line,
            url: link.url,
            missing: result.missing,
          });
        }
      } else if (kind === "external") {
        if (!externalLinks.has(link.url)) {
          externalLinks.set(link.url, { file: path.relative(ROOT, file), line: link.line });
        }
      }
    }
  }

  const brokenLocal = localLinks.filter((link) => link.missing);
  console.log(`Scanned ${files.length} Markdown and HTML files.`);
  console.log(`Local links: ${localLinks.length} checked, ${brokenLocal.length} broken.`);

  for (const link of brokenLocal) {
    console.log(`  BROKEN  ${link.file}:${link.line}  ${link.url}`);
  }

  let exitCode = brokenLocal.length > 0 ? 1 : 0;

  if (offline) {
    console.log(`External links: ${externalLinks.size} found, not checked (--offline).`);
  } else {
    const results = [];
    const entries = [...externalLinks.entries()];
    let cursor = 0;
    async function worker() {
      while (cursor < entries.length) {
        const index = cursor;
        cursor += 1;
        const [url, source] = entries[index];
        const result = await checkExternal(url);
        results.push({ url, source, ...result });
      }
    }
    await Promise.all(Array.from({ length: Math.min(6, entries.length) }, worker));

    const brokenExternal = results.filter((result) => result.status === "broken");
    const blockedExternal = results.filter((result) => result.status === "blocked");
    const okExternal = results.filter((result) => result.status === "ok");

    console.log(
      `External links: ${results.length} checked, ${okExternal.length} ok, ${blockedExternal.length} blocked, ${brokenExternal.length} broken.`
    );
    for (const result of blockedExternal) {
      console.log(
        `  BLOCKED ${result.source.file}:${result.source.line}  ${result.url}  (HTTP ${result.code}; retry before removing)`
      );
    }
    for (const result of brokenExternal) {
      console.log(
        `  BROKEN  ${result.source.file}:${result.source.line}  ${result.url}  (${result.code})`
      );
    }
    if (brokenExternal.length > 0) exitCode = 1;
  }

  if (exitCode === 0) {
    console.log("Link check passed.");
  } else {
    console.log("Link check failed. Fix the broken links above.");
  }
  return exitCode;
}

if (require.main === module) {
  run().then((code) => {
    process.exitCode = code;
  });
}

module.exports = {
  collectContentFiles,
  extractLinks,
  classifyLink,
  localTarget,
  checkExternal,
  run,
};
