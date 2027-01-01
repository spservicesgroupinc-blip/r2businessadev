# R² Development Group LLC

The interactive website pairs a Three.js diagram with a four-stage example of a local contractor’s sales process. The site includes service details, a guided tour, a linked client gallery, and a project inquiry form.

## Run the site

Open index.html directly, or run the following in PowerShell with Node.js 22 or newer installed.

```powershell
npm.cmd ci
npm.cmd test
npm.cmd run build
npm.cmd start
```

Open http://127.0.0.1:4178/ for the development preview. It rebuilds on page requests. The build writes the same standalone page to index.html and dist/index.html. Deploy only the dist directory. Fonts, client artwork, styles, and the Three.js runtime are embedded.

## Editing

- src/index.html holds the branding, hero, client portfolio, and contact fields.
- src/content.js holds service details, pricing, the seven topics, icons, and connections. The panel layout assumes three inputs, two channels, one follow-up step, and one outcome.
- src/art.js and src/scene.js draw and position the interactive 3D layers.
- src/reader.js and src/wave.js run the process view. The wave test samples a complete cycle at five display sizes.
- src/site.css holds the responsive layouts, including a selectable CSS fallback if WebGL is unavailable.

## Contact

Submit validates the form on the page. Without a configured endpoint, the form explains that the inquiry was not sent and keeps the visitor’s entries in place.

The Google Apps Script scaffold is in apps-script/Code.gs. Keep the recipient in the private RR_NOTIFICATION_EMAIL script property. Set VITE_GOOGLE_SCRIPT_URL to the deployed web app URL ending in /exec in the build environment and rebuild. For local development, set it in the same PowerShell session before running the build or starting the server.

The site requires a positive response with a matching request ID before showing a receipt. A failed request keeps the entered details. Retrying without edits uses the same request ID to prevent duplicate records.

## Review before publishing

Confirm the proposed service scope and the free AI audit offer. Test on a phone and a WebGL-capable desktop, including reduced motion, touch gestures, keyboard navigation, and form submission. The contractor journey illustrates a possible workflow and makes no performance claims.
