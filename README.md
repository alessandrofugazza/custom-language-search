# Region Search

A Chrome extension that searches Google with a selectable result region. Italy and Portugal are available by default.

## Install locally

1. Install Node.js 22.18 or newer, then run `npm install` and `npm run build`.
2. Open `chrome://extensions`, enable **Developer mode**, and select **Load unpacked**.
3. Select this project's `dist` folder. Rebuild and reload the extension after making changes.

## Use

Open the extension, enter a search, select a region, and choose **Search Google**. Select **Edit regions** to add, change, or remove regions. Enter a name and a two-letter country code for each region; codes must be unique. The first region is selected by default. Changes are saved with Chrome's sync storage and take effect the next time the popup opens.

The extension sends the query and selected country code to Google using its `gl` parameter. This tailors results to a region but does not guarantee that results come only from that country.

Run `npm test` for focused checks.
