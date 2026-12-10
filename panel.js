// panel.js: the logic behind the "Page Checker" tab.
//
// Big idea: this panel runs in DevTools, NOT in the web page, so it cannot use
// `document` to see the page. Instead we send a function to the page with
// chrome.devtools.inspectedWindow.eval(), the page runs it, and the result comes back.

// 1. This function runs INSIDE the inspected page. It can only return plain data
//    (strings, numbers, arrays, objects), because the result is copied back as JSON.
function scanPage() {
  const headings = [...document.querySelectorAll("h1, h2, h3, h4, h5, h6")].map((h) => ({
    level: Number(h.tagName[1]), // "H2" -> 2
    text: h.textContent.trim().slice(0, 120),
  }));

  const imagesMissingAlt = [...document.images]
    .filter((img) => !img.hasAttribute("alt"))
    .map((img) => img.currentSrc || img.src);

  const links = [...document.links].map((a) => ({
    text: a.textContent.trim().slice(0, 80) || "(no text)",
    href: a.href,
    // A link that opens a new tab (target="_blank") should have rel="noopener"
    // (or "noreferrer"), so the new page can't control this one via window.opener.
    unsafeNewTab:
      a.target === "_blank" && !/\bno(opener|referrer)\b/i.test(a.rel),
  }));

  return { title: document.title, headings, imagesMissingAlt, links };
}

// 2. Send the function to the page as text: "(function scanPage() {...})()".
function runScan() {
  const code = `(${scanPage.toString()})()`;
  chrome.devtools.inspectedWindow.eval(code, (result, error) => {
    if (error) {
      show("summary", `Could not scan this page: ${error.description || error.value || "unknown error"}`);
      return;
    }
    render(result);
  });
}

// 3. Draw the results. We only ever use textContent (never innerHTML), because the
//    text comes from someone else's web page and must not be treated as code.
function render({ title, headings, imagesMissingAlt, links }) {
  show("summary", `“${title || "Untitled page"}”`);

  showWarnings(findProblems({ headings, links }));

  fillList("headings", headings, (h) => `${"  ".repeat(h.level - 1)}H${h.level}  ${h.text}`);
  fillList("images", imagesMissingAlt, (src) => src);
  fillList("links", links, (l) => `${l.unsafeNewTab ? "⚠ " : ""}${l.text} → ${l.href}`);

  show("headings-count", headings.length);
  show("images-count", imagesMissingAlt.length);
  show("links-count", links.length);
}

// Each check looks at the scan results and returns a warning message, or nothing.
function findProblems({ headings, links }) {
  const problems = [];

  // A page should have exactly one H1: it tells readers and search engines
  // what the page is about.
  const h1Count = headings.filter((h) => h.level === 1).length;
  if (h1Count === 0) problems.push("No H1 heading: give the page one main title.");
  if (h1Count > 1) problems.push(`${h1Count} H1 headings: a page should have only one.`);

  const unsafe = links.filter((l) => l.unsafeNewTab).length;
  if (unsafe > 0) {
    problems.push(`${unsafe} link(s) open a new tab without rel="noopener" (marked ⚠ below).`);
  }

  return problems;
}

function showWarnings(problems) {
  const list = document.getElementById("warnings");
  list.replaceChildren();
  for (const text of problems) {
    const li = document.createElement("li");
    li.textContent = `⚠ ${text}`;
    list.append(li);
  }
}

function fillList(id, items, toText) {
  const list = document.getElementById(id);
  list.replaceChildren(); // clear the previous scan
  if (items.length === 0) {
    const li = document.createElement("li");
    li.className = "empty";
    li.textContent = "None found";
    list.append(li);
    return;
  }
  for (const item of items) {
    const li = document.createElement("li");
    li.textContent = toText(item);
    list.append(li);
  }
}

function show(id, text) {
  document.getElementById(id).textContent = text;
}

// 4. Scan when the button is clicked, and again whenever the page navigates.
document.getElementById("check").addEventListener("click", runScan);
chrome.devtools.network.onNavigated.addListener(() => setTimeout(runScan, 500));
