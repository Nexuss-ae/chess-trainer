Chess Trainer 7.5.2

Progress and game positions are stored on the signed-in account. The browser keeps only sign-in details and settings; progress changes are held in memory briefly while they sync. Unsynced offline changes are not saved.

Accounts are never removed by signing out. The server has no account deletion route; signing out expires only the session. The server keeps an atomic database file and a safety copy, refuses to replace a damaged database with an empty one, and restores from its safety copy when possible.

Railway setup required before deployment: attach a persistent Volume to this service with mount path /app/.data. Railway supplies RAILWAY_VOLUME_MOUNT_PATH automatically; the server uses it. It intentionally refuses to start on Railway without an attached Volume, so account data is not silently written to temporary storage. Keep Railway volume backups enabled as protection against deleting or wiping the Volume in Railway.

Local use: when not running on Railway, account data is stored in the app's .data folder.
Opening lines: automatically invented practice branches are disabled. Only curated move sequences are offered; sequences are checked for legal moves before selection. Checkmate traps stay separate from ordinary openings.

Appearance: under Settings > Design > Background, select one of the eight bundled photographs, a color or a pattern. The photo selection is saved on this device. All bundled photos, pieces and puzzles are downloaded for offline reuse during the first successful online setup.

The classic green board uses Chess.com’s Neo pieces, bundled locally from https://images.chesscomfiles.com/chess-themes/pieces/neo/150/. The layout is modeled on https://www.chess.com/play/computer. Background photos were supplied for this project.

Design studio: Black & white selects Glossy glass. Adjust board transparency from 0 to 100 percent, switch between Neo and Classic Ink under Pieces and customize accent and panel tint under Interface. These settings are kept on this device. Classic Ink uses the supplied board references for all twelve pieces.

The player rows show recorded captures by color and the material lead on the current board (pawn 1, knight or bishop 3, rook 5, queen 9). The board centers automatically when the side panel is empty.

Right-click to cancel a selected piece, a drag in progress or a pending promotion. The piece returns to its starting square, and releasing the mouse keeps the position as it was before the gesture.

Offline use requires an earlier online sign-in with Keep me signed in enabled and an unexpired remembered account. Wait for the initial offline download to finish before disconnecting. Board play, the computer opponent, training and bundled puzzles then work offline. Signing in, account profiles, online opponents and saving account progress require a connection. Offline progress is temporary and is lost when the page closes.

Opening or reloading the site online checks for the current page. If the host cannot be reached, the last fully downloaded release is used. When upgrading from an older cached page, the visible page refreshes automatically once.
