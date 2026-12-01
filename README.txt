Chess Trainer 7.5.1

Progress and game positions are stored on the signed-in account. The browser keeps only sign-in details and settings; progress changes are held in memory briefly while they sync. Unsynced offline changes are not saved.

Accounts are never removed by signing out. The server has no account deletion route; signing out expires only the session. The server keeps an atomic database file and a safety copy, refuses to replace a damaged database with an empty one, and restores from its safety copy when possible.

Railway setup required before deployment: attach a persistent Volume to this service with mount path /app/.data. Railway supplies RAILWAY_VOLUME_MOUNT_PATH automatically; the server uses it. It intentionally refuses to start on Railway without an attached Volume, so account data is not silently written to temporary storage. Keep Railway volume backups enabled as protection against deleting or wiping the Volume in Railway.

Local use: when not running on Railway, account data is stored in the app's .data folder.
Opening lines: automatically invented practice branches are disabled. Only curated move sequences are offered; sequences are checked for legal moves before selection. Checkmate traps stay separate from ordinary openings.

Appearance: under Settings > Design > Background, select one of the eight bundled photographs, a color or a pattern. The photo selection is saved on this device. Viewed photos are cached by the service worker for offline reuse.

The classic green board uses Chess.com’s Neo pieces, bundled locally from https://images.chesscomfiles.com/chess-themes/pieces/neo/150/. The layout is modeled on https://www.chess.com/play/computer. Background photos were supplied for this project.

Design studio: Black & white selects Glossy glass. Adjust board transparency from 0 to 100 percent, switch between Neo and Classic Ink under Pieces and customize accent and panel tint under Interface. These settings are kept on this device. Classic Ink uses the supplied board references for all twelve pieces.

The player rows show recorded captures by color and the material lead on the current board (pawn 1, knight or bishop 3, rook 5, queen 9). The board centers automatically when the side panel is empty.

Right-click to cancel a selected piece, a drag in progress or a pending promotion. The piece returns to its starting square, and releasing the mouse keeps the position as it was before the gesture.
