Chess Trainer 7.1.22

General settings now manage your account. Your display name and picture are saved on the server.
Board coordinates are in Design. Drag to place a piece immediately or click two squares to animate the move.
The sidebar lists the host’s planned changes. A dismissible notice appears on each visit.

For Railway: mount a persistent volume at /app/.data so accounts and profile pictures survive redeploys. The server stores its account database at DATA_DIR (default: /app/.data). If you previously had an account but the user list is empty, the old database is not present on the current server. After deploying with persistent storage, sign in again or recreate the account; progress still saved in this browser is included when creating an account.
