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

  fillList("headings", headings, (h) => `${"  ".repeat(h.level - 1)}H${h.level}  ${h.text}`);
  fillList("images", imagesMissingAlt, (src) => src);
  fillList("links", links, (l) => `${l.text} → ${l.href}`);

  show("headings-count", headings.length);
  show("images-count", imagesMissingAlt.length);
  show("links-count", links.length);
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
