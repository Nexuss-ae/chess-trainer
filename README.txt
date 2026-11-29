Chess Trainer 7.1.16 — Inline appearance fix

WHAT CHANGED
- Embedded the piece renderer and appearance styles directly in index.html so a missing separately deployed asset cannot stop the board from starting.
- Bumped the application and service-worker cache version to 7.1.16.
- Added General, Design, and Audio tabs in Settings, with each control moved into the appropriate section.
- Rebuilt the piece library from the six supplied references as six vector silhouette sets: Soft Classic, Rounded Club, Gothic, French Classic, Engraved, and Bold Outline. Each set gives the pawn, knight, bishop, rook, queen, and king its own form; board materials remain separate.
- Fixed the standard-position preview so it redraws the pieces immediately whenever a shape is selected. The selected shape also updates the active board.
- Added a dedicated fixed background layer so page background presets and the custom color visibly apply behind the interface.
- Spaced the board color controls and board-size slider to prevent overlap, and adjusted the design editor to stack cleanly on narrower screens.
- Expanded board finishes to eleven choices, including oak, walnut, maple, felt, slate, marble, linen, leather, carbon weave, and glazed ceramic, using detailed CSS textures that work offline.
- Added the appearance scripts and styles to the offline service-worker cache.
- Retained the 7.1.10 startup syntax fix.
- Fixed the missing separator in the main game script that caused a syntax error, blank board, empty opening list, and broken tactics startup.
- Added a dedicated Design Studio tab in Settings, with separate Board, Piece shapes, Board texture, Background, and Presets sections.
- Added a live preview of the standard starting position beside the design controls. Board palettes, custom light/dark colors, piece styles, and materials update the preview immediately and save on this device.
- Added a Background section with ten offline-ready page looks (including grass, chessboard, wood, sky, galaxy, aurora, ocean, sunset, and midnight) plus a custom color picker. The selection is saved on the device.
- Renamed the tactics line-reveal button to Solution and arranged controls as Hint, Solution, Restart puzzle, Next puzzle.
- Removed the old opening-trainer Solution and Restart buttons and added a working Restart puzzle control to tactics training.
- Rebuilt board movement visuals: click-to-move glides smoothly from its source square to the destination, while drag-and-drop follows the pointer and snaps into place immediately on release. Opponent and automatic moves glide too.
- Ensured the first move is animated by syncing the displayed move-history baseline before each move.
- Kept click-move pieces at their exact board size and moved them in a straight path with translation only.
- Changed the selected square to a full pale-yellow highlight while keeping the piece fully opaque.
- Added right-click annotations: toggle a pale-red square with a right-click, or hold and drag between squares to add/remove a yellow arrow.
- Fixed the first move so its animation starts reliably, and kept the moving piece at exactly the same size along the straight path between squares.
- Changed the selected square from a yellow circle to a full pale-yellow square; the piece remains fully opaque.
- Added right-click annotations: right-click a square to toggle a soft red highlight, or hold and drag right-click to add or remove a yellow move arrow.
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
