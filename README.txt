Chess Trainer 7.2.0

Progress and game positions are stored on the signed-in account. The browser keeps only sign-in details and settings; progress changes are held in memory briefly while they sync. Unsynced offline changes are not saved.

Accounts are never removed by signing out. The server has no account deletion route; signing out expires only the session. The server keeps an atomic database file and a safety copy, refuses to replace a damaged database with an empty one, and restores from its safety copy when possible.

Railway setup required before deployment: attach a persistent Volume to this service with mount path /app/.data. Railway supplies RAILWAY_VOLUME_MOUNT_PATH automatically; the server uses it. It intentionally refuses to start on Railway without an attached Volume, so account data is not silently written to temporary storage. Keep Railway volume backups enabled as protection against deleting or wiping the Volume in Railway.

Local use: when not running on Railway, account data is stored in the app's .data folder.
Opening lines: automatically invented practice branches are disabled. Only curated move sequences are offered; sequences are checked for legal moves before selection. Checkmate traps stay separate from ordinary openings.

Visual update: Chess.com-inspired classic green-and-ivory board, charcoal interface, persistent desktop navigation, green action controls, and a smooth board preset. Uses the existing original chess pieces and local game rules.
