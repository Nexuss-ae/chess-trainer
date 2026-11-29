Chess Trainer 7.1.18 — Inline appearance fix

WHAT CHANGED
- Embedded the piece renderer and appearance styles directly in index.html so a missing separately deployed asset cannot stop the board from starting.
- Bumped the application and service-worker cache version to 7.1.18.
- Added General, Design, and Audio tabs in Settings, with each control moved into the appropriate section.
- Restored the original standard chess glyphs as the only piece style and removed the piece-shapes tab from Design settings.

RAILWAY STORAGE
For account records to survive a redeploy or restart, add a Railway Volume to this service and mount it at /data. Add the service variable DATA_DIR=/data. Without a volume, account records are kept in the container filesystem and may be lost on redeploy. Use the included Dockerfile and deploy this folder as the project root.

LOCAL START
Run npm start in this folder, then open the local URL shown by your Node server. To keep local account data, the server creates .data/accounts.json beside the app. Do not upload that file publicly.

PUZZLE SOURCE
Puzzle positions, solution lines, ratings, and themes are from the Lichess public puzzle database sample hosted by aKevinM and are used under the public-domain terms of the original Lichess data.
Samples: https://github.com/aKevinM/Lichess-Puzzles-Analysis (cleaned and uncleaned sample files)
Official database: https://database.lichess.org/#puzzles
