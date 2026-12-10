# Page Checker: a Chrome DevTools extension

![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=black)
![HTML5](https://img.shields.io/badge/HTML5-E34F26?logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?logo=css3&logoColor=white)
![Chrome Extension](https://img.shields.io/badge/Chrome-Manifest_V3-4285F4?logo=googlechrome&logoColor=white)

Page Checker adds a **Page Checker** tab to Chrome DevTools. With one click, it lists the page's heading outline, the images missing alt text and every link. It's a small learning project showing how DevTools extensions work.

## Built with

- **JavaScript**: the scanning logic and the DevTools APIs
- **HTML and CSS**: the panel's layout and styling, which follows Chrome's light or dark theme
- **Chrome Extensions (Manifest V3)**: `chrome.devtools.panels` to add the tab and `chrome.devtools.inspectedWindow` to read the page

## Features

Open DevTools on any page, choose the **Page Checker** tab and click **Check this page** to:

- see the heading outline (H1–H6), indented by level
- find images with no `alt` attribute, a common accessibility problem
- list every link with its text and address, with empty links marked "(no text)"

The scan also reruns automatically when the inspected page navigates.

## How it's built

| File | Role |
|---|---|
| `manifest.json` | Tells Chrome about the extension. `devtools_page` is the key line. |
| `devtools.html` / `devtools.js` | Hidden page that runs when DevTools opens and creates the tab. |
| `panel.html` / `panel.css` | The tab's layout and styling. |
| `panel.js` | Sends `scanPage()` to the inspected page with `chrome.devtools.inspectedWindow.eval`, then lists the results. |

The panel lives inside DevTools, not inside the web page, so it can't use `document` directly. It asks the page to run a function and copies back the plain data that function returns. Results are added with `textContent`, not `innerHTML`, so text from the page is never treated as code.

## Future improvements

- Flag pages with no H1, or more than one
- Highlight an element in the page when you click its row (`inspect()` in `inspectedWindow.eval`)
- Check for links that open in a new tab without `rel="noopener"`

## Getting started

1. Download this repository (green **Code** button → **Download ZIP**) and unzip it.
2. In Chrome, open `chrome://extensions` and switch on **Developer mode** (top right).
3. Click **Load unpacked** and choose the unzipped folder.
4. Open any website, press **F12** (or right-click → **Inspect**), and pick the **Page Checker** tab. You may need the `»` menu if DevTools is narrow.

After editing a file, click the reload icon on the extension's card in `chrome://extensions`, then close and reopen DevTools.
