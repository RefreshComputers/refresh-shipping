# refresh-shipping

Hosting for the Refresh Computers shipping-label app (self-updating), served by GitHub Pages at
https://refreshcomputers.github.io/refresh-shipping/

- `app.js`: the staff app, loaded by the `ship.html` launcher kept on each shop PC.
- `version.json`: current version + sha256 of `app.js`; the launcher checks it every time it opens.

No secrets here. Carrier, WooCommerce and RepairShopr keys live only in the shipping API (Cloudflare Worker);
each PC stores only a staff key in its browser. Files are generated and pushed by `publish.sh`; don't edit by hand.
