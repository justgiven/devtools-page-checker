# Page Checker: a Chrome DevTools extension

Adds a **Page Checker** tab to Chrome DevTools. Click **Check this page** to see:

- the page's heading outline (H1–H6), indented by level
- images with no `alt` attribute (a common accessibility problem)
- every link, with its text and address

It's a small learning project showing how DevTools extensions work.

## Try it

1. Download this repository (green **Code** button → **Download ZIP**) and unzip it.
2. In Chrome, open `chrome://extensions` and switch on **Developer mode** (top right).
3. Click **Load unpacked** and choose the unzipped folder.
4. Open any website, press **F12** (or right-click → **Inspect**), and pick the **Page Checker** tab. You may need the `»` menu if DevTools is narrow.

After editing a file, click the reload icon on the extension's card in `chrome://extensions`, then close and reopen DevTools.

## How it works

| File | Role |
|---|---|
| `manifest.json` | Tells Chrome about the extension. `devtools_page` is the key line. |
| `devtools.html` / `devtools.js` | Hidden page that runs when DevTools opens and creates the tab. |
| `panel.html` / `panel.css` | The tab's layout and styling. |
| `panel.js` | Sends `scanPage()` to the inspected page with `chrome.devtools.inspectedWindow.eval`, then lists the results. |

The panel lives inside DevTools, not inside the web page, so it can't use `document` directly. It asks the page to run a function and copies back the plain data that function returns. Results are added with `textContent`, not `innerHTML`, so text from the page is never treated as code.

## Ideas to extend it

- Flag pages with no H1, or more than one
- Highlight an element in the page when you click its row (`inspect()` in `inspectedWindow.eval`)
- Check for links that open in a new tab without `rel="noopener"`
