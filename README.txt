Chess Trainer 7.1.7 — Accounts and tactics

WHAT CHANGED
- Renamed the tactics line-reveal button to Solution and arranged controls as Hint, Solution, Restart puzzle, Next puzzle.
- Removed the old opening-trainer Solution and Restart buttons and added a working Restart puzzle control to tactics training.
- Rebuilt board movement visuals: click-to-move glides smoothly from its source square to the destination, while drag-and-drop follows the pointer and snaps into place immediately on release. Opponent and automatic moves glide too.
- Added 1,999 distinct Lichess puzzle positions with recorded solution lines, difficulty ratings, and tactical themes. The set includes a second sample with a much broader endgame selection.
- Added progressive tactics training with rating, level, streak, accuracy, hints, line reveal, and motif filters. Progress is stored with the account and cached on this device.
- Added account registration and sign-in. Usernames are unique; display names may repeat. Passwords are never stored in plain text; the server stores a salted scrypt hash.
- Added a 30-day sign-in option. If it is unchecked, the browser session is shorter-lived.
- Added a public All users directory in the sidebar and kept the signed-in player list in Extras > Settings. It shows display names with usernames below. The status chip follows the browser connection state.
- Added a scrollable sidebar and a Host To-Do section for the changes you still want to make.
- Applied the same theme-matched checkbox style across the entire site, and animated the green sign-in/create-account selector.
- Usernames and passwords now show clear validation messages and accept only letters, numbers, dots, hyphens, and underscores.
- Added server API routes for accounts and progress, plus a persistent JSON account store.
- Offline app caching now includes the tactics set and account/tactics interface files. Sign-in, the player list, and cross-device sync require a connection to the server; already cached puzzles and progress remain usable offline on that device.

RAILWAY STORAGE
For account records to survive a redeploy or restart, add a Railway Volume to this service and mount it at /data. Add the service variable DATA_DIR=/data. Without a volume, account records are kept in the container filesystem and may be lost on redeploy. Use the included Dockerfile and deploy this folder as the project root.

LOCAL START
Run npm start in this folder, then open the local URL shown by your Node server. To keep local account data, the server creates .data/accounts.json beside the app. Do not upload that file publicly.

PUZZLE SOURCE
Puzzle positions, solution lines, ratings, and themes are from the Lichess public puzzle database sample hosted by aKevinM and are used under the public-domain terms of the original Lichess data.
Samples: https://github.com/aKevinM/Lichess-Puzzles-Analysis (cleaned and uncleaned sample files)
Official database: https://database.lichess.org/#puzzles
