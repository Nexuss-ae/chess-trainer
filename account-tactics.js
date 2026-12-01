(() => {
  "use strict";
  const $id = id => document.getElementById(id);
  const AUTH_CACHE_KEY = "ct_auth_cache";
  const LAST_USER_KEY = "ct_auth_last_user";
  const ACCOUNT_PROGRESS_KEYS = new Set(["ct", "ct_game_sessions_v53", "ct_pvp_sessions", "ct_tactics_progress", "ct_tactics_session"]);
  const nativeStorageGet = Storage.prototype.getItem;
  const nativeStorageSet = Storage.prototype.setItem;
  const nativeStorageRemove = Storage.prototype.removeItem;
  let accountProgress = {};
  for (const key of ACCOUNT_PROGRESS_KEYS) {
    const legacyValue = nativeStorageGet.call(localStorage, key);
    if (typeof legacyValue === "string" && legacyValue.length <= 220000) accountProgress[key] = legacyValue;
    nativeStorageRemove.call(localStorage, key);
  }
  let accountUser = null;
  window.getBoardPlayerProfile = () => accountUser;
  let accountOffline = false;
  let syncTimer = null;
  let syncBusy = false;
  let syncAgain = false;
  let progressMuted = false;
  let progressLoadedForAccount = false;
  let accountProgressDirty = false;
  let puzzleRows = [];
  let puzzleById = new Map();
  let tacticProgress = { solved: 0, attempts: 0, misses: 0, streak: 0, bestStreak: 0, rating: 500, xp: 0, solvedIds: [] };
  let tacticPuzzle = null;
  let tacticPlayerColor = "w";
  let tacticLine = [];
  let tacticMoveIndex = 0;
  let tacticMistakes = 0;
  let tacticHints = 0;
  let tacticAutoTimer = null;
  const tacticInvalidIds = new Set();
  let tacticSolved = false;
  let tacticFilter = "all";
  const originalSubmitUserMove = submitUserMove;

  function readJson(key, fallback) {
    try { return JSON.parse(localStorage.getItem(key) || ""); } catch (_) { return fallback; }
  }
  function collectProgress() {
    return { ...accountProgress };
  }
  function writeProgress(data) {
    progressMuted = true;
    try {
      accountProgress = {};
      for (const [key, value] of Object.entries(data || {})) {
        if (ACCOUNT_PROGRESS_KEYS.has(key) && typeof value === "string" && value.length <= 220000) accountProgress[key] = value;
      }
      // Remove progress written by older releases after it has been linked to
      // the signed-in account. New progress stays in memory until sent to API.
      for (const key of ACCOUNT_PROGRESS_KEYS) nativeStorageRemove.call(localStorage, key);
      accountProgressDirty = false;
    } finally { progressMuted = false; }
  }
  function scheduleProgressSync() {
    if (!accountUser || accountOffline || progressMuted) return;
    clearTimeout(syncTimer);
    syncTimer = setTimeout(syncProgress, 900);
  }
  async function api(path, options) {
    const response = await fetch(path, {
      credentials: "same-origin",
      cache: "no-store",
      ...options,
      headers: { "Content-Type": "application/json", ...(options && options.headers || {}) }
    });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok) {
      const error = new Error(payload.error || "The request could not be completed.");
      error.status = response.status;
      throw error;
    }
    return payload;
  }
  async function syncProgress() {
    if (!accountUser || accountOffline || !accountProgressDirty) return;
    if (syncBusy) { syncAgain = true; return; }
    syncBusy = true;
    try {
      await api("/api/progress", { method: "PUT", body: JSON.stringify({ progress: collectProgress() }) });
      accountProgressDirty = false;
    } catch (error) {
      setAuthStatus("Could not reach your account. Keep this page open and the progress will retry; it is not saved on this device.", false, true);
    } finally {
      syncBusy = false;
      if (syncAgain) { syncAgain = false; scheduleProgressSync(); }
    }
  }
  Storage.prototype.getItem = function(key) {
    const name = String(key);
    if (this === localStorage && ACCOUNT_PROGRESS_KEYS.has(name)) {
      return Object.prototype.hasOwnProperty.call(accountProgress, name) ? accountProgress[name] : null;
    }
    return nativeStorageGet.call(this, key);
  };
  Storage.prototype.setItem = function(key, value) {
    const name = String(key);
    if (this === localStorage && ACCOUNT_PROGRESS_KEYS.has(name)) {
      accountProgress[name] = String(value);
      if (!progressMuted && accountUser && !accountOffline) { accountProgressDirty = true; scheduleProgressSync(); }
      return;
    }
    nativeStorageSet.call(this, key, value);
  };
  Storage.prototype.removeItem = function(key) {
    const name = String(key);
    if (this === localStorage && ACCOUNT_PROGRESS_KEYS.has(name)) {
      delete accountProgress[name];
      if (!progressMuted && accountUser && !accountOffline) { accountProgressDirty = true; scheduleProgressSync(); }
      return;
    }
    nativeStorageRemove.call(this, key);
  };

  function buildGate() {
    const html = '<div id="ctAuthGate" hidden><section class="ct-auth-card" role="dialog" aria-modal="true" aria-labelledby="ctAuthTitle"><div class="ct-auth-brand"><div class="ct-auth-mark" aria-hidden="true">♞</div><div><h2 id="ctAuthTitle">Your chess trainer</h2><p>Sign in to keep your progress with your account.</p></div></div><div class="ct-auth-tabs" data-active="login"><span class="ct-auth-tab-indicator" aria-hidden="true"></span><button type="button" class="active" data-auth-tab="login">Sign in</button><button type="button" data-auth-tab="register">Create account</button></div><form id="ctAuthForm" class="ct-auth-fields"><label>Username<input id="ctAuthUsername" name="username" maxlength="24" autocomplete="username" required pattern="[A-Za-z0-9._-]{3,24}" title="Use only letters, numbers, dots, hyphens, and underscores (3–24 characters)."><small id="ctUsernameHelp" class="ct-auth-field-note">3–24 characters: letters, numbers, dots, hyphens, or underscores.</small></label><label id="ctDisplayNameWrap" hidden>Display name<input id="ctAuthDisplayName" name="displayName" maxlength="32" autocomplete="nickname"></label><label>Password<input id="ctAuthPassword" name="password" type="password" minlength="8" maxlength="128" pattern="[A-Za-z0-9._-]{8,128}" title="Use 8–128 letters, numbers, dots, hyphens, or underscores." autocomplete="current-password" required><small id="ctPasswordHelp" class="ct-auth-field-note">8–128 characters: letters, numbers, dots, hyphens, or underscores.</small></label><label class="ct-auth-remember"><input id="ctRemember30" type="checkbox" checked><span>Keep me signed in on this device for 30 days</span></label><button id="ctAuthSubmit" class="ct-auth-submit" type="submit">Sign in</button><p id="ctAuthStatus" class="ct-auth-status" role="status" aria-live="polite"></p><p class="ct-auth-note">Your progress is saved to your account and follows you between devices. Other players can see your display name and username. Unsynced offline changes are held only while this page stays open.</p></form></section></div>';
    document.body.insertAdjacentHTML("afterbegin", html);
    $id("ctAuthGate").hidden = true;
    $id("ctAuthGate").querySelectorAll("[data-auth-tab]").forEach(button => {
      button.addEventListener("click", () => setAuthTab(button.dataset.authTab));
    });
    $id("ctAuthForm").addEventListener("submit", submitAuthForm);
    installAuthValidation();
  }
  function installAuthValidation() {
    const rules = [
      [$id("ctAuthUsername"), $id("ctUsernameHelp"), /^[A-Za-z0-9._-]{3,24}$/, "Use only letters, numbers, dots, hyphens, and underscores (3–24 characters)."],
      [$id("ctAuthPassword"), $id("ctPasswordHelp"), /^[A-Za-z0-9._-]{8,128}$/, "Use 8–128 letters, numbers, dots, hyphens, or underscores."]
    ];
    for (const [input, help, pattern, message] of rules) {
      const hint = help.textContent;
      const validate = () => {
        const invalid = input.value.length > 0 && !pattern.test(input.value);
        input.setCustomValidity(invalid ? message : "");
        help.textContent = invalid ? message : hint;
        help.classList.toggle("invalid", invalid);
      };
      input.addEventListener("input", validate);
      input.addEventListener("change", validate);
    }
  }
  function setAuthTab(tab) {
    const register = tab === "register";
    $id("ctAuthForm").dataset.mode = register ? "register" : "login";
    $id("ctAuthGate").querySelector(".ct-auth-tabs").dataset.active = register ? "register" : "login";
    $id("ctAuthForm").querySelectorAll("[data-auth-tab]").forEach(button => button.classList.toggle("active", button.dataset.authTab === tab));
    $id("ctDisplayNameWrap").hidden = !register;
    $id("ctAuthDisplayName").required = register;
    $id("ctAuthPassword").autocomplete = register ? "new-password" : "current-password";
    $id("ctAuthSubmit").textContent = register ? "Create account" : "Sign in";
    $id("ctAuthStatus").textContent = "";
    $id("ctAuthStatus").classList.remove("ok");
  }
  function setAuthStatus(message, ok, visible) {
    const target = $id("ctAuthStatus");
    if (!target) return;
    target.textContent = message || "";
    target.classList.toggle("ok", !!ok);
    if (visible) target.style.visibility = "visible";
  }
  function setAuthUser(user, remember, offline, preserveExpiry) {
    const profileChanged = !accountUser || accountUser.username !== user.username || accountUser.displayName !== user.displayName || accountUser.avatar !== user.avatar;
    accountUser = user;
    if (profileChanged) refreshBoardProfiles();
    accountOffline = !!offline;
    if (profileChanged) resetProfileEditor();
    else updateProfileControls();
    const priorCache = readJson(AUTH_CACHE_KEY, null);
    const sameCachedUser = priorCache && priorCache.user && priorCache.user.username.toLowerCase() === user.username.toLowerCase();
    const remembered = preserveExpiry && sameCachedUser ? priorCache.remembered !== false : remember !== false;
    const expires = preserveExpiry && sameCachedUser ? priorCache.expiresAt : Date.now() + (remembered ? 30 * 24 * 60 * 60 * 1000 : 12 * 60 * 60 * 1000);
    try {
      localStorage.setItem(AUTH_CACHE_KEY, JSON.stringify({ user, expiresAt: expires, remembered }));
      localStorage.setItem(LAST_USER_KEY, user.username.toLowerCase());
    } catch (_) {}
    renderAccountChip();
    const gate = $id("ctAuthGate");
    if (gate) gate.hidden = true;
    document.body.classList.toggle("account-offline", accountOffline);
  }
  function showGate() {
    $id("ctAuthGate").hidden = false;
    setAuthTab("login");
    $id("ctAuthUsername").focus();
  }
  async function submitAuthForm(event) {
    event.preventDefault();
    const form = $id("ctAuthForm");
    const register = form.dataset.mode === "register";
    const button = $id("ctAuthSubmit");
    button.disabled = true;
    button.textContent = register ? "Creating account…" : "Signing in…";
    setAuthStatus("", false);
    try {
      const payload = {
        username: $id("ctAuthUsername").value.trim(),
        password: $id("ctAuthPassword").value,
        remember: $id("ctRemember30").checked,
        ...(register ? { displayName: $id("ctAuthDisplayName").value.trim(), progress: collectProgress() } : {})
      };
      const result = await api(register ? "/api/register" : "/api/login", { method: "POST", body: JSON.stringify(payload) });
      const priorName = localStorage.getItem(LAST_USER_KEY);
      let accountData = result.progress || {};
      const sameAccountOnDevice = priorName === result.user.username.toLowerCase();
      if (!register && sameAccountOnDevice && !Object.keys(accountData).length && Object.keys(collectProgress()).length) {
        // One-time migration from the old device-only save into this account.
        accountData = collectProgress();
        await api("/api/progress", { method: "PUT", body: JSON.stringify({ progress: accountData }) });
      }
      writeProgress(accountData);
      progressLoadedForAccount = true;
      setAuthUser(result.user, payload.remember, false);
      await restoreAccountProgress();
      setAuthStatus(register ? "Account created. Your progress is linked to this account." : "Signed in. Your saved progress is ready.", true);
      await updateAccountPanel();
      try { localStorage.setItem(LAST_USER_KEY, result.user.username.toLowerCase()); } catch (_) {}
      scheduleProgressSync();
    } catch (error) {
      setAuthStatus(error.message, false);
    } finally {
      button.disabled = false;
      button.textContent = register ? "Create account" : "Sign in";
    }
  }

  let draftAvatar = null;
  let profileSaving = false;
  let profileReading = false;
  let pictureRevision = 0;

  function drawAvatar(target, picture, name) {
    target.replaceChildren();
    if (picture) {
      const img = new Image();
      img.alt = "";
      img.src = picture;
      target.append(img);
    } else {
      target.textContent = Array.from(name || "?")[0].toLocaleUpperCase();
    }
  }
  function updateProfileControls() {
    const form = $id("ctProfileForm");
    if (!form) return;
    const offline = !navigator.onLine || accountOffline;
    // Keep the picture picker usable for a locally cached account while offline.
    // Only saving needs the server connection; disabling the fieldset made the
    // native file chooser appear available while silently blocking its click.
    $id("ctProfileName").disabled = !accountUser || offline || profileSaving;
    $id("ctProfileFile").disabled = !accountUser || profileSaving || profileReading;
    $id("ctSaveProfile").disabled = !accountUser || offline || profileReading || profileSaving;
    $id("ctRemovePhoto").disabled = !accountUser || offline || !draftAvatar || profileReading || profileSaving;
    $id("ctProfileOffline").hidden = !offline;
  }
  function resetProfileEditor() {
    if (!accountUser || !$id("ctProfileForm")) return;
    pictureRevision++;
    profileReading = false;
    draftAvatar = accountUser.avatar || null;
    $id("ctProfileName").value = accountUser.displayName;
    $id("ctProfileUsername").textContent = "@" + accountUser.username;
    $id("ctProfileFile").value = "";
    drawAvatar($id("ctProfileAvatar"), draftAvatar, accountUser.displayName);
    updateProfileControls();
  }
  async function thumbnail(file) {
    if (!["image/png", "image/jpeg", "image/webp"].includes(file.type) || file.size > 6 * 1024 * 1024) {
      throw new Error("Choose a JPG, PNG or WebP image up to 6 MB.");
    }
    const url = URL.createObjectURL(file);
    try {
      const img = new Image();
      img.src = url;
      await img.decode();
      const size = Math.min(img.naturalWidth, img.naturalHeight);
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = 160;
      const ctx = canvas.getContext("2d");
      ctx.fillStyle = "#fff";
      ctx.fillRect(0, 0, 160, 160);
      ctx.drawImage(img, (img.naturalWidth - size) / 2, (img.naturalHeight - size) / 2, size, size, 0, 0, 160, 160);
      return canvas.toDataURL("image/jpeg", 0.82);
    } finally {
      URL.revokeObjectURL(url);
    }
  }
  function installProfileEditor() {
    $id("generalView").innerHTML = `
      <form id="ctProfileForm" class="ct-profile-form">
        <h3>Your account</h3>
        <fieldset>
          <div class="ct-profile-identity">
            <span id="ctProfileAvatar" class="ct-avatar" aria-hidden="true"></span>
            <div><strong id="ctProfileUsername"></strong><small>Username</small></div>
          </div>
          <label>Display name<input id="ctProfileName" maxlength="32" required autocomplete="nickname"></label>
          <label>Profile picture<input id="ctProfileFile" type="file" accept="image/jpeg,image/png,image/webp"></label>
          <small>Your display name and picture appear in the user list and sidebar.</small>
          <div class="ct-profile-actions">
            <button id="ctSaveProfile" class="primary" type="submit">Save changes</button>
            <button id="ctRemovePhoto" type="button">Remove picture</button>
          </div>
        </fieldset>
        <small id="ctProfileOffline" hidden>You can choose a picture here, then connect to save your profile changes.</small>
        <p id="ctProfileStatus" role="status"></p>
      </form>
      <button type="button" id="ctLogout" class="ct-logout">Sign out</button>`;
    const status = $id("ctProfileStatus");
    $id("ctProfileFile").addEventListener("change", async event => {
      const file = event.target.files[0];
      if (!file) return;
      const revision = ++pictureRevision;
      profileReading = true;
      status.textContent = "";
      updateProfileControls();
      try {
        const picture = await thumbnail(file);
        if (revision !== pictureRevision) return;
        draftAvatar = picture;
        drawAvatar($id("ctProfileAvatar"), picture, accountUser.displayName);
      } catch (error) {
        if (revision === pictureRevision) {
          event.target.value = "";
          status.textContent = error.name === "EncodingError" ? "This image could not be opened." : error.message;
        }
      } finally {
        if (revision === pictureRevision) { profileReading = false; updateProfileControls(); }
      }
    });
    $id("ctRemovePhoto").onclick = () => {
      pictureRevision++;
      profileReading = false;
      draftAvatar = null;
      $id("ctProfileFile").value = "";
      drawAvatar($id("ctProfileAvatar"), null, $id("ctProfileName").value);
      status.textContent = "Save changes to remove your picture.";
      updateProfileControls();
    };
    $id("ctProfileForm").onsubmit = async event => {
      event.preventDefault();
      if (!accountUser || accountOffline || profileSaving || profileReading) return;
      profileSaving = true;
      status.textContent = "Saving…";
      updateProfileControls();
      try {
        const result = await api("/api/profile", {
          method: "PUT",
          body: JSON.stringify({ displayName: $id("ctProfileName").value.trim(), avatar: draftAvatar })
        });
        setAuthUser(result.user, false, false, true);
        await refreshPublicUsers();
        status.textContent = "Profile saved.";
      } catch (error) { status.textContent = error.message; }
      finally { profileSaving = false; updateProfileControls(); }
    };
    window.addEventListener("offline", updateProfileControls);
    window.addEventListener("online", updateProfileControls);
  }

  function installVisitNotice() {
    const dialog = document.createElement("dialog");
    dialog.id = "ctVisitNotice";
    dialog.setAttribute("aria-labelledby", "ctNoticeTitle");
    dialog.setAttribute("aria-describedby", "ctNoticeMessage");
    dialog.innerHTML = `<h2 id="ctNoticeTitle">Host to-do list</h2>
      <p id="ctNoticeMessage">The host’s to-do list may have changed since your last visit. You can find it in the sidebar.</p>
      <form method="dialog"><button type="submit" class="primary" autofocus>Got it</button></form>`;
    document.body.append(dialog);
    dialog.addEventListener("close", () => {
      if (!$id("ctAuthGate").hidden) $id("ctAuthUsername").focus();
    });
    dialog.showModal();
    window.addEventListener("pageshow", event => {
      if (event.persisted && !dialog.open) dialog.showModal();
    });
  }
  function renderAccountChip() {
    const host = $id("ctAccountChip");
    if (!host || !accountUser) return;
    host.innerHTML = "";
    const display = document.createElement("strong");
    display.textContent = accountUser.displayName;
    const username = document.createElement("small");
    username.textContent = "@" + accountUser.username + (navigator.onLine ? " · online" : " · offline");
    const avatar = document.createElement("span");
    avatar.className = "ct-avatar";
    avatar.setAttribute("aria-hidden", "true");
    drawAvatar(avatar, accountUser.avatar, accountUser.displayName);
    const names = document.createElement("div");
    names.append(display, username);
    host.append(avatar, names);
  }
  function installAccountUi() {
    const nav = $id("modeTabs");
    const foot = document.querySelector(".sidebar-foot");
    const accountChip = document.createElement("div");
    accountChip.id = "ctAccountChip";
    accountChip.className = "ct-account-chip";
    accountChip.setAttribute("aria-live", "polite");
    if (foot) foot.before(accountChip);
    installProfileEditor();
    const tactic = document.createElement("section");
    tactic.id = "ctTacticsPanel";
    tactic.className = "card ct-tactics-panel";
    tactic.innerHTML = '<div class="cardhead"><span class="cardtitle">Tactics training</span><span class="eyebrow">Solve · learn · level up</span></div><p class="sub">Find the forcing idea yourself. Puzzles move from easier positions toward harder ones as your rating grows.</p><div class="ct-tactic-stats"><div class="ct-tactic-stat"><strong id="ctStatRating">500</strong><span>Training rating</span></div><div class="ct-tactic-stat"><strong id="ctStatSolved">0</strong><span>Puzzles solved</span></div><div class="ct-tactic-stat"><strong id="ctStatAccuracy">—</strong><span>Puzzle success</span></div><div class="ct-tactic-stat"><strong id="ctStatStreak">0</strong><span>Best streak</span></div></div><div class="ct-tactic-level"><strong id="ctLevelTitle">Level 1 · First patterns</strong><span id="ctLevelRange">Starting out</span></div><div class="ct-tactic-progress"><i id="ctLevelProgress" style="width:0%"></i></div><div class="ct-tactic-controls"><label>Focus<select id="ctTacticFilter"><option value="all">All tactical themes</option><option value="mate">Checkmate patterns</option><option value="fork">Forks</option><option value="pin">Pins & skewers</option><option value="sacrifice">Sacrifices</option><option value="hangingPiece">Win a piece</option><option value="endgame">Endgame tactics</option><option value="opening">Opening tactics</option><option value="middlegame">Middlegame tactics</option></select></label><label>Challenge<select id="ctTacticPace"><option value="step">My current level</option><option value="easy">Gentle warm-up</option><option value="mixed">Surprise me</option><option value="hard">Stretch challenge</option></select></label></div><div class="ct-tactic-method" aria-label="A useful move-finding routine"><div class="ct-method-step"><b>1 · Check</b>Can I force the king?</div><div class="ct-method-step"><b>2 · Capture</b>What is loose or defended?</div><div class="ct-method-step"><b>3 · Threaten</b>What must they answer?</div></div><div class="ct-tactic-prompt"><strong id="ctTacticPrompt">Loading the puzzle set…</strong><p id="ctTacticDescription">Look for checks, captures, and threats before choosing.</p></div><div id="ctTacticTags" class="ct-tactic-tags"></div><div id="ctTacticFeedback" class="ct-tactic-feedback" role="status" aria-live="polite">Your turn. Find the strongest continuation.</div><div class="ct-tactic-actions"><button type="button" id="ctTacticHint">Give me a hint</button><button type="button" id="ctTacticReveal">Solution</button><button type="button" id="ctTacticRestart">Restart puzzle</button><button type="button" id="ctTacticNext" class="primary">Next puzzle</button></div><div id="ctTacticExplain" class="ct-tactic-explain" hidden></div><p class="ct-tactic-source">Puzzle positions and solution lines: <a href="https://database.lichess.org/#puzzles" target="_blank" rel="noreferrer">Lichess public puzzle database</a> (public domain). 1,999 included puzzles.</p>';
    $id("pn").append(tactic);
    const planned = document.createElement("section");
    planned.id = "ctPlannedPanel";
    planned.className = "card ct-planned-panel";

    planned.innerHTML = `<div class="cardhead"><h2 class="cardtitle">Host to-do list</h2></div>
      <ul class="ct-host-tasks">
        <li>If you have any suggestions, please tell Miko.</li>
      </ul>`;
    $id("pn").append(planned);
    const usersPage = document.createElement("section");
    usersPage.id = "ctUsersPage";
    usersPage.className = "card ct-users-page";
    usersPage.innerHTML = '<div class="cardhead"><span class="cardtitle">All users</span><button type="button" id="ctUsersRefresh" class="ct-users-refresh">Refresh</button></div><p class="sub">Everyone who has created an account appears here. Display names can repeat; usernames are unique.</p><div id="ctPublicUserList" class="ct-users" aria-live="polite"><span class="ct-user-empty">Loading users…</span></div>';
    $id("pn").append(usersPage);
    if (nav) {
      nav.innerHTML = nav.innerHTML
        .replace('<span class="sidebar-label">SINGLEPLAYER</span>', '<span class="sidebar-label">SINGLEPLAYER</span><button type="button" data-mode="tactics"><span class="nav-icon">✦</span><span>Tactics training</span></button>')
        .replace('<span class="sidebar-label">PERSONALIZE</span>', '<span class="sidebar-label">EXTRAS</span>');
      nav.insertAdjacentHTML("beforeend", '<div class="sidebar-group"><span class="sidebar-label">HOST TO-DO</span><button type="button" data-mode="planned"><span class="nav-icon">✦</span><span>Host to-do list</span></button></div>');
      nav.insertAdjacentHTML("beforeend", '<div class="sidebar-group"><span class="sidebar-label">COMMUNITY</span><button type="button" data-mode="users"><span class="nav-icon">♙</span><span>All users</span></button></div>');
    }
    const logout = $id("ctLogout");
    logout.addEventListener("click", logoutAccount);
    $id("ctUsersRefresh").addEventListener("click", refreshPublicUsers);
    window.addEventListener("online", () => { renderAccountChip(); if (activeMode === "users") refreshPublicUsers(); });
    window.addEventListener("offline", () => { renderAccountChip(); if (activeMode === "users") refreshPublicUsers(); });
    $id("ctTacticFilter").addEventListener("change", event => { tacticFilter = event.target.value; loadNewTactic(true); });
    $id("ctTacticPace").addEventListener("change", () => loadNewTactic(true));
    $id("ctTacticHint").addEventListener("click", giveTacticHint);
    $id("ctTacticRestart").addEventListener("click", restartTacticPuzzle);
    $id("ctTacticNext").addEventListener("click", () => loadNewTactic(true));
    $id("ctTacticReveal").addEventListener("click", revealTacticLine);
    document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible" && accountUser) scheduleProgressSync(); });
    window.addEventListener("online", async () => {
      if (!accountUser) return;
      try {
        const previous = localStorage.getItem(LAST_USER_KEY);
        const result = await api("/api/me");
        const fetched = await api("/api/progress");
        let data = fetched.progress || {};
        if (previous === result.user.username.toLowerCase() && progressLoadedForAccount && accountProgressDirty) {
          data = collectProgress();
          await api("/api/progress", { method: "PUT", body: JSON.stringify({ progress: data }) });
        }
        writeProgress(data);
        progressLoadedForAccount = true;
        setAuthUser(result.user, false, false, true);
        await restoreAccountProgress();
        await updateAccountPanel();
      } catch (error) {
        if (error.status === 401) { progressLoadedForAccount = false; showGate(); }
      }
    });
  }

  function renderSiteUsers(list, users, offline) {
    list.replaceChildren();
    if (!users.length) {
      const empty = document.createElement("span");
      empty.className = "ct-user-empty";
      empty.textContent = "No accounts yet.";
      list.append(empty);
      return;
    }
    users.forEach(user => {
      const isSelf = !!accountUser && user.username.toLowerCase() === accountUser.username.toLowerCase();
      const row = document.createElement("div");
      row.className = "ct-user-row" + (isSelf ? " is-self" : "");
      const avatar = document.createElement("span");
      avatar.className = "ct-user-avatar";
      avatar.setAttribute("aria-hidden", "true");
      drawAvatar(avatar, user.avatar, user.displayName || user.username);
      const names = document.createElement("span");
      names.className = "ct-user-names";
      const display = document.createElement("strong");
      display.textContent = user.displayName || user.username;
      const username = document.createElement("small");
      username.textContent = "@" + user.username;
      names.append(display, username);
      row.append(avatar, names);
      if (isSelf) {
        const badge = document.createElement("span");
        badge.className = "ct-user-you";
        badge.textContent = "You";
        row.append(badge);
      }
      list.append(row);
    });
    if (offline) {
      const note = document.createElement("span");
      note.className = "ct-user-empty";
      note.textContent = "You are offline, so only your saved profile is shown.";
      list.append(note);
    }
  }
  async function loadSiteUsers(list) {
    if (!list) return;
    if (!navigator.onLine || accountOffline) {
      renderSiteUsers(list, accountUser ? [accountUser] : [], true);
      return;
    }
    list.innerHTML = '<span class="ct-user-empty">Loading users…</span>';
    try {
      const result = await api("/api/users");
      const usersByName = new Map((Array.isArray(result.users) ? result.users : [])
        .filter(user => user && typeof user.username === "string")
        .map(user => [user.username.toLowerCase(), user]));
      // Include the signed-in profile even if an older server response omits it.
      if (accountUser && !usersByName.has(accountUser.username.toLowerCase())) {
        usersByName.set(accountUser.username.toLowerCase(), accountUser);
      }
      const users = [...usersByName.values()].sort((a, b) =>
        (a.displayName || a.username).localeCompare(b.displayName || b.username, undefined, { sensitivity: "base" }) ||
        a.username.localeCompare(b.username, undefined, { sensitivity: "base" }));
      renderSiteUsers(list, users, false);
    } catch (_) { list.innerHTML = '<span class="ct-user-empty">Could not reach the user list. Make sure the latest server package is deployed.</span>'; }
  }
  async function refreshPublicUsers() { await loadSiteUsers($id("ctPublicUserList")); }
  function updateAccountPanel() { renderAccountChip(); }
  async function logoutAccount() {
    try { if (!accountOffline) await api("/api/logout", { method: "POST", body: "{}" }); } catch (_) {}
    accountUser = null;
    accountOffline = false;
    accountProgress = {};
    accountProgressDirty = false;
    progressLoadedForAccount = false;
    progressMuted = true;
    try { nativeStorageRemove.call(localStorage, AUTH_CACHE_KEY); }
    finally { progressMuted = false; }
    location.reload();
  }

  const themeNames = {
    mate: "Checkmate", mateIn1: "Mate in one", mateIn2: "Mate in two", mateIn3: "Mate in three",
    fork: "Fork", pin: "Pin", skewer: "Skewer", sacrifice: "Sacrifice", discoveredAttack: "Discovered attack",
    deflection: "Deflection", attraction: "Decoy", interference: "Interference", hangingPiece: "Loose piece",
    trappedPiece: "Trapped piece", doubleCheck: "Double check", zwischenzug: "In-between move",
    endgame: "Endgame", opening: "Opening", middlegame: "Middlegame", backRankMate: "Back-rank mate",
    smotheredMate: "Smothered mate", promotion: "Promotion", crushing: "Winning attack", advantage: "Tactical edge",
    short: "Forcing line"
  };
  function themeLabels(puzzle) {
    return (puzzle.themes || []).filter(tag => !["short", "long", "veryLong", "crushing", "advantage", "equality", "opening", "middlegame", "endgame"].includes(tag))
      .slice(0, 3).map(tag => themeNames[tag] || tag.replace(/([A-Z])/g, " $1").replace(/^./, x => x.toUpperCase()));
  }
  function focusLabel(puzzle) {
    const tags = puzzle.themes || [];
    if (tags.includes("mate")) return "Checkmate pattern";
    if (tags.includes("fork")) return "Fork";
    if (tags.includes("pin") || tags.includes("skewer")) return "Pin or skewer";
    if (tags.includes("sacrifice")) return "Sacrificial attack";
    if (tags.includes("hangingPiece")) return "Loose piece";
    return "Tactical sequence";
  }
  function explainTheme(puzzle) {
    const tags = puzzle.themes || [];
    if (tags.includes("mate")) return "The sequence is forcing because the king has limited safe replies. Track every escape square and check whether the final move covers them all.";
    if (tags.includes("fork")) return "The key move creates two threats at once. After the opponent answers the more urgent threat, the second target remains available.";
    if (tags.includes("pin") || tags.includes("skewer")) return "A line piece is tied to a more valuable target. Look for a move that attacks along the same file, rank, or diagonal.";
    if (tags.includes("sacrifice")) return "The material offer is purposeful: it opens a line, removes a defender, or pulls a key piece away. Check what becomes vulnerable after the capture.";
    if (tags.includes("discoveredAttack")) return "One piece moves with tempo and uncovers an attack from a second piece. Check whether both threats can be met at once.";
    if (tags.includes("endgame")) return "In the endgame, count forcing checks and pawn races, then compare king activity and promotion squares.";
    if (tags.includes("hangingPiece") || tags.includes("trappedPiece")) return "Look for a piece with too few defenders or escape squares. A forcing move can win it before it gets safe.";
    return "Compare forcing checks, captures, and direct threats. The strongest move changes what the opponent is allowed to do next.";
  }
  function tacticLevel() {
    const rating = Math.max(400, Number(tacticProgress.rating) || 500);
    const level = Math.max(1, Math.floor((rating - 400) / 150) + 1);
    const floor = Math.min(2600, 400 + (level - 1) * 150);
    return { rating, level, floor, ceil: floor + 149, progress: Math.round(((rating - floor) / 150) * 100) };
  }
  function updateTacticStats() {
    const level = tacticLevel();
    $id("ctStatRating").textContent = Math.round(level.rating);
    $id("ctStatSolved").textContent = tacticProgress.solved;
    $id("ctStatAccuracy").textContent = tacticProgress.attempts ? Math.round((tacticProgress.solved / tacticProgress.attempts) * 100) + "%" : "—";
    $id("ctStatStreak").textContent = tacticProgress.bestStreak;
    $id("ctLevelTitle").textContent = "Level " + level.level + " · " + (level.level < 4 ? "Building patterns" : level.level < 9 ? "Tactical vision" : "Advanced calculation");
    $id("ctLevelRange").textContent = level.floor + "–" + level.ceil + " puzzle rating";
    $id("ctLevelProgress").style.width = Math.max(3, Math.min(100, level.progress)) + "%";
  }
  function saveTacticProgress() {
    try { localStorage.setItem("ct_tactics_progress", JSON.stringify(tacticProgress)); } catch (_) {}
    updateTacticStats();
  }
  function tacticMatchesFilter(puzzle) {
    if (tacticFilter === "all") return true;
    const themes = puzzle.themes || [];
    if (tacticFilter === "mate") return themes.includes("mate") || themes.some(x => x.startsWith("mateIn"));
    if (tacticFilter === "pin") return themes.includes("pin") || themes.includes("skewer");
    if (tacticFilter === "sacrifice") return themes.includes("sacrifice") || themes.includes("deflection") || themes.includes("attraction");
    return themes.includes(tacticFilter);
  }
  function chooseTactic() {
    const pace = $id("ctTacticPace").value;
    const level = tacticLevel();
    let target = level.rating;
    if (pace === "easy") target = Math.max(400, level.rating - 220);
    if (pace === "hard") target = Math.min(3000, level.rating + 260);
    if (pace === "mixed") target = 1200 + Math.random() * 1100;
    let pool = puzzleRows.filter(p => !tacticInvalidIds.has(p.id) && tacticMatchesFilter(p));
    if (!pool.length) pool = puzzleRows.filter(p => !tacticInvalidIds.has(p.id));
    if (!pool.length) return null;
    const unseen = pool.filter(p => !tacticProgress.solvedIds.includes(p.id));
    if (unseen.length) pool = unseen;
    const near = pool.filter(p => Math.abs(p.rating - target) <= 240);
    if (near.length) pool = near;
    const scored = pool.map(p => ({ puzzle: p, delta: Math.abs(p.rating - target) }));
    const bestDelta = Math.min(...scored.map(x => x.delta));
    const band = scored.filter(x => x.delta <= bestDelta + 90).map(x => x.puzzle);
    return band[Math.floor(Math.random() * band.length)] || pool[Math.floor(Math.random() * pool.length)];
  }
  function applyUci(game, uci) {
    if (!game || !uci || uci.length < 4) return null;
    const move = game.moves({ verbose: true }).find(m => m.from === uci.slice(0, 2) && m.to === uci.slice(2, 4) && (m.promotion || "") === (uci[4] || ""));
    return move ? game.move(move.san) : null;
  }
  function loadPuzzlePosition(puzzle, fen) {
    const game = new Chess(fen || puzzle.fen);
    if (!fen) {
      const setup = applyUci(game, puzzle.moves[0]);
      if (!setup) return null;
      tacticLine = puzzle.moves.slice(1);
    }
    return game;
  }
  function saveTacticSession() {
    if (!tacticPuzzle || !g) return;
    const session = {
      puzzleId: tacticPuzzle.id, fen: g.fen(), line: tacticLine, moveIndex: tacticMoveIndex,
      mistakes: tacticMistakes, hints: tacticHints, solved: tacticSolved, playerColor: tacticPlayerColor, filter: tacticFilter
    };
    try {
      localStorage.setItem("ct_tactics_session", JSON.stringify(session));
      localStorage.setItem("ct_active_mode", "tactics");
    } catch (_) {}
  }
  function renderTacticPuzzle() {
    if (!tacticPuzzle) return;
    const labels = themeLabels(tacticPuzzle);
    const phase = (tacticPuzzle.themes || []).find(tag => ["opening", "middlegame", "endgame"].includes(tag));
    $id("ctTacticPrompt").textContent = focusLabel(tacticPuzzle) + " · " + tacticPuzzle.rating + " puzzle rating";
    $id("ctTacticDescription").textContent = tacticSolved ? "Puzzle complete. Take a moment to identify why the combination works before moving on." : (phase ? phase[0].toUpperCase() + phase.slice(1) + " position. Find the strongest continuation for " + (tacticPlayerColor === "w" ? "White" : "Black") + "." : "Find the strongest continuation for " + (tacticPlayerColor === "w" ? "White" : "Black") + ".");
    $id("ctTacticTags").replaceChildren();
    labels.forEach(label => {
      const tag = document.createElement("span");
      tag.className = "ct-tactic-tag";
      tag.textContent = label;
      $id("ctTacticTags").append(tag);
    });
    $id("ctTacticFeedback").textContent = tacticSolved ? "Solved! The line has been completed." : "Your turn. Find the strongest move.";
    $id("ctTacticFeedback").className = "ct-tactic-feedback" + (tacticSolved ? " good" : "");
    $id("ctTacticNext").textContent = tacticSolved ? "Next puzzle" : "Skip puzzle";
    $id("ctTacticReveal").disabled = tacticSolved;
    $id("ctTacticExplain").hidden = !tacticSolved;
    $id("ctTacticExplain").innerHTML = tacticSolved ? "<strong>Why the idea works</strong>" + explainTheme(tacticPuzzle) : "";
    updateTacticStats();
  }
  function startTacticPuzzle(puzzle, savedSession) {
    tacticPuzzle = puzzle;
    tacticFilter = savedSession && savedSession.filter || $id("ctTacticFilter").value || "all";
    $id("ctTacticFilter").value = tacticFilter;
    tacticMistakes = savedSession && savedSession.mistakes || 0;
    tacticHints = savedSession && savedSession.hints || 0;
    tacticSolved = !!(savedSession && savedSession.solved);
    if (savedSession) {
      tacticLine = savedSession.line || puzzle.moves.slice(1);
      tacticMoveIndex = savedSession.moveIndex || 0;
      tacticPlayerColor = savedSession.playerColor || "w";
      const replay = new Chess(puzzle.fen);
      const played = [puzzle.moves[0], ...tacticLine.slice(0,tacticMoveIndex)];
      const valid = played.every(uci => applyUci(replay,uci));
      g = valid && replay.fen() === savedSession.fen ? replay : new Chess(savedSession.fen || puzzle.fen);
    } else {
      const position = loadPuzzlePosition(puzzle);
      if (!position) { tacticInvalidIds.add(puzzle.id); if (tacticInvalidIds.size >= puzzleRows.length) { $id("ctTacticPrompt").textContent = "Puzzle positions could not be loaded."; $id("ctTacticFeedback").textContent = "The available positions were invalid. Refresh the puzzle data and try again."; return; } return loadNewTactic(true); }
      g = position;
      tacticPlayerColor = g.turn();
      tacticLine = puzzle.moves.slice(1);
      tacticMoveIndex = 0;
      tacticSolved = false;
    }
    R = { col: tacticPlayerColor, name: "Tactics", lines: [] };
    G = {};
    F = null;
    currentLine = null;
    activeMode = "tactics";
    botMode = false;
    freeMode = false;
    localMode = false;
    directMode = false;
    onlineMode = false;
    courseMode = false;
    scenarioMode = null;
    currentScenario = null;
    busy = false;
    done = tacticSolved;
    last = null;
    sel = null;
    tg = [];
    hint = [];
    waitingForBranch = false;
    if (tacticAutoTimer) { clearTimeout(tacticAutoTimer); tacticAutoTimer = null; }
    document.body.classList.remove("settings-mode", "scenario-mode", "bot-mode", "course-mode", "local-mode", "online-mode", "direct-mode", "free-mode", "planned-mode", "users-mode");
    document.body.classList.add("tactics-mode");
    $id("scenarioPanel").hidden = true;
    $id("botControls").hidden = true;
    $id("botGameActions").hidden = true;
    $id("botStart").hidden = true;
    setActiveMode("tactics");
    if (!$id("ctTacticsPanel").isConnected) $id("pn").append($id("ctTacticsPanel"));
    saveTacticSession();
    renderTacticPuzzle();
    render();
    closeNavigation();
    window.scrollTo({ top: 0, behavior: "smooth" });
    if (!tacticSolved && g.turn() !== tacticPlayerColor) scheduleTacticReply();
  }
  async function loadTacticData() {
    if (puzzleRows.length) return true;
    $id("ctTacticPrompt").textContent = "Loading checked puzzle lines…";
    try {
      const response = await fetch("./tactics.json?v=7.5.2", { cache: "force-cache" });
      if (!response.ok) throw new Error("Puzzle set could not be loaded.");
      puzzleRows = await response.json();
      puzzleById = new Map(puzzleRows.map(p => [p.id, p]));
      puzzleRows.sort((a, b) => a.rating - b.rating);
      return true;
    } catch (error) {
      $id("ctTacticPrompt").textContent = "Puzzle set is not available yet.";
      $id("ctTacticFeedback").textContent = "Reconnect once to load the offline puzzle set, then try again.";
      return false;
    }
  }
  async function showTactics() {
    savePvpBeforeSwitch();
    if (botTimer) { clearTimeout(botTimer); botTimer = null; }
    resetPvpUi();
    activeMode = "tactics"; botMode = false; freeMode = false; localMode = false; directMode = false; onlineMode = false;
    document.body.classList.remove("settings-mode", "scenario-mode", "bot-mode", "course-mode", "local-mode", "online-mode", "direct-mode", "free-mode", "planned-mode");
    document.body.classList.add("tactics-mode");
    $id("scenarioPanel").hidden = true; $id("botControls").hidden = true; $id("botGameActions").hidden = true;
    setActiveMode("tactics");
    try { localStorage.setItem("ct_active_mode", "tactics"); } catch (_) {}
    await loadTacticData();
    if (activeMode !== "tactics") return;
    if (!puzzleRows.length) { g = new Chess(); R = { col: "w", name: "Tactics", lines: [] }; render(); return; }
    let saved = readJson("ct_tactics_session", null);
    const savedPuzzle = saved && puzzleById.get(saved.puzzleId);
    if (saved && savedPuzzle) startTacticPuzzle(savedPuzzle, saved);
    else loadNewTactic(false);
  }
  function restartTacticPuzzle() {
    if (!tacticPuzzle) return;
    const puzzle = tacticPuzzle;
    if (tacticAutoTimer) { clearTimeout(tacticAutoTimer); tacticAutoTimer = null; }
    startTacticPuzzle(puzzle, null);
    if (tacticPuzzle === puzzle) {
      $id("ctTacticFeedback").textContent = "Puzzle restarted. Try the line again.";
      $id("ctTacticFeedback").className = "ct-tactic-feedback";
      saveTacticSession();
    }
  }
  function loadNewTactic(userRequested) {
    if (!puzzleRows.length) return;
    if (tacticAutoTimer) { clearTimeout(tacticAutoTimer); tacticAutoTimer = null; }
    const puzzle = chooseTactic();
    if (!puzzle) { $id("ctTacticPrompt").textContent = "Puzzle positions could not be loaded."; $id("ctTacticFeedback").textContent = "The available positions were invalid. Refresh the puzzle data and try again."; return; }
    tacticProgress.attempts++;
    saveTacticProgress();
    startTacticPuzzle(puzzle, null);
    $id("ctTacticFeedback").textContent = userRequested ? "Fresh puzzle. Take your time and calculate the full line." : "Start with forcing moves: checks, captures, then threats.";
    $id("ctTacticFeedback").className = "ct-tactic-feedback";
  }
  function tacticMoveMatches(move, uci) {
    return !!move && !!uci && move.from === uci.slice(0, 2) && move.to === uci.slice(2, 4) && (move.promotion || "") === (uci[4] || "");
  }
  function completeTactic(earned) {
    tacticSolved = true;
    done = true;
    busy = false;
    const firstSolve = !tacticProgress.solvedIds.includes(tacticPuzzle.id);
    if (earned !== false && firstSolve) {
      tacticProgress.solved++;
      tacticProgress.streak++;
      tacticProgress.bestStreak = Math.max(tacticProgress.bestStreak, tacticProgress.streak);
      tacticProgress.xp += Math.max(20, 70 - tacticMistakes * 12 - tacticHints * 8);
      tacticProgress.rating = Math.min(3000, Math.max(400, tacticProgress.rating + Math.max(6, 22 - tacticMistakes * 4 - tacticHints * 3)));
      tacticProgress.solvedIds.push(tacticPuzzle.id);
    }
    renderTacticPuzzle();
    saveTacticSession();
    render();
  }
  function scheduleTacticReply() {
    if (tacticSolved || !tacticPuzzle) return;
    if (tacticAutoTimer) clearTimeout(tacticAutoTimer);
    busy = true;
    tacticAutoTimer = setTimeout(() => {
      tacticAutoTimer = null;
      let applied = false;
      while (tacticMoveIndex < tacticLine.length && g.turn() !== tacticPlayerColor) {
        const move = applyUci(g, tacticLine[tacticMoveIndex]);
        if (!move) break;
        last = [move.from, move.to];
        tacticMoveIndex++;
        applied = true;
      }
      busy = false;
      if (!applied && tacticMoveIndex < tacticLine.length) {
        $id("ctTacticFeedback").textContent = "This recorded line did not match the position. Skip this puzzle and continue.";
        $id("ctTacticFeedback").className = "ct-tactic-feedback bad";
      } else if (tacticMoveIndex >= tacticLine.length) {
        completeTactic();
        return;
      } else {
        saveTacticSession();
        render();
      }
    }, 430);
  }
  function acceptTacticSan(san) {
    if (activeMode !== "tactics") return originalSubmitUserMove(san);
    if (done || busy || tacticSolved || !tacticPuzzle) return;
    const move = g.moves({ verbose: true }).find(item => item.san === san);
    if (!move) return;
    const expected = tacticLine[tacticMoveIndex];
    if (!tacticMoveMatches(move, expected)) {
      boardMoveIntent = null;
      tacticMistakes++;
      tacticProgress.misses++;
      tacticProgress.streak = 0;
      sel = null; tg = []; hint = [];
      saveTacticProgress();
      const advice = tacticMistakes === 1 ? "Look again at forcing checks and undefended targets. Your move is still available to try." : "Try the hint button to focus your calculation.";
      $id("ctTacticFeedback").textContent = "That move does not match the recorded best line. " + advice;
      $id("ctTacticFeedback").className = "ct-tactic-feedback bad";
      render();
      return;
    }
    const played = g.move(san);
    if (played) {
      last = [played.from, played.to];
      tacticMoveIndex++;
      sel = null; tg = []; hint = [];
      $id("ctTacticFeedback").textContent = "Good move. Now check how the opponent’s best defense changes the position.";
      $id("ctTacticFeedback").className = "ct-tactic-feedback good";
      saveTacticSession();
      if (tacticMoveIndex >= tacticLine.length) completeTactic();
      else if (g.turn() !== tacticPlayerColor) {
        render();
        scheduleTacticReply();
      }
      else render();
    }
  }
  function giveTacticHint() {
    if (!tacticPuzzle || tacticSolved) return;
    const expected = tacticLine[tacticMoveIndex];
    if (!expected) return;
    tacticHints++;
    tacticProgress.misses++;
    tacticProgress.streak = 0;
    saveTacticProgress();
    if (tacticHints === 1) {
      hint = [expected.slice(0, 2)];
      $id("ctTacticFeedback").textContent = "Hint: focus on the piece on " + expected.slice(0, 2) + ". What forcing move can it make?";
    } else {
      hint = [expected.slice(0, 2), expected.slice(2, 4)];
      $id("ctTacticFeedback").textContent = "The move is " + expected.slice(0, 2) + " to " + expected.slice(2, 4) + ". Try to calculate the opponent’s reply.";
    }
    $id("ctTacticFeedback").className = "ct-tactic-feedback";
    render();
    saveTacticSession();
  }
  function revealTacticLine() {
    if (!tacticPuzzle || tacticSolved) return;
    if (tacticAutoTimer) { clearTimeout(tacticAutoTimer); tacticAutoTimer = null; }
    while (tacticMoveIndex < tacticLine.length) {
      const move = applyUci(g, tacticLine[tacticMoveIndex]);
      if (!move) break;
      last = [move.from, move.to];
      tacticMoveIndex++;
    }
    tacticHints++;
    tacticProgress.misses++;
    tacticProgress.streak = 0;
    saveTacticProgress();
    completeTactic(false);
    $id("ctTacticFeedback").textContent = "Line shown. Study the final pattern, then try another puzzle.";
    $id("ctTacticFeedback").className = "ct-tactic-feedback";
  }
  async function restoreAccountProgress() {
    persistenceEnabled = true;
    st = { d: 0, p: 0, xp: 0, run: 0, best: 0, ...readJson("ct", {}) };
    gameSnapshots = readJson("ct_game_sessions_v53", {}) || {};
    pvpSaved = readJson("ct_pvp_sessions", { local: null, online: null }) || { local: null, online: null };
    tacticProgress = { solved: 0, attempts: 0, misses: 0, streak: 0, bestStreak: 0, rating: 500, xp: 0, solvedIds: [], ...readJson("ct_tactics_progress", {}) };
    updateTacticStats();
    renderJourney();
    const mode = localStorage.getItem("ct_active_mode") || "trainer";
    if (mode === "tactics") { await showTactics(); return; }
    if (mode === "settings") { showSettingsMode(); return; }
    if (mode === "planned") { showPlanned(); return; }
    if (mode === "users") { showUsers(); return; }
    if (["trainer", "middle", "end", "bot"].includes(mode) && gameSnapshots[mode] && restoreMode(mode)) return;
    showTrainerMode();
  }
  async function bootAccount() {
    const cached = readJson(AUTH_CACHE_KEY, null);
    try {
      const previous = localStorage.getItem(LAST_USER_KEY);
      const result = await api("/api/me");
      const progressResult = await api("/api/progress");
      let remote = progressResult.progress || {};
      const sameAccountOnDevice = previous === result.user.username.toLowerCase();
      if (!Object.keys(remote).length && sameAccountOnDevice && Object.keys(collectProgress()).length) {
        // Move a legacy save for this same username into the account once.
        remote = collectProgress();
        await api("/api/progress", { method: "PUT", body: JSON.stringify({ progress: remote }) });
      }
      writeProgress(remote);
      progressLoadedForAccount = true;
      setAuthUser(result.user, true, false, true);
      await restoreAccountProgress();
      await updateAccountPanel();
    } catch (error) {
      if (navigator.onLine && error.status === 401) {
        // Keep the old save in memory for the sign-in/register migration form.
        showGate();
        if (cached && cached.user) $id("ctAuthUsername").value = cached.user.username;
        setAuthStatus("Please sign in again or create your account. Older progress will be linked when you register.", false, true);
        return;
      }
      if (cached && cached.user && cached.remembered !== false && cached.expiresAt > Date.now()) {
        setAuthUser(cached.user, false, true, true);
        // No private progress is loaded from browser storage while offline.
        accountProgress = {};
        accountProgressDirty = false;
        st = { d: 0, p: 0, xp: 0, run: 0, best: 0 };
        gameSnapshots = {};
        pvpSaved = { local: null, online: null };
        tacticProgress = { solved: 0, attempts: 0, misses: 0, streak: 0, bestStreak: 0, rating: 500, xp: 0, solvedIds: [] };
        updateTacticStats(); renderJourney();
        if (localStorage.getItem("ct_active_mode") === "tactics") {
          await loadTacticData();
          loadNewTactic(false);
        } else if (localStorage.getItem("ct_active_mode") === "planned") showPlanned();
        else if (localStorage.getItem("ct_active_mode") === "users") showUsers();
        else showTrainerMode();
      } else showGate();
    }
  }

  buildGate();
  installAccountUi();
  tacticProgress = { ...tacticProgress, ...readJson("ct_tactics_progress", {}) };
  function showUsers() {
    savePvpBeforeSwitch();
    if (botTimer) { clearTimeout(botTimer); botTimer = null; }
    if (activeMode === "tactics") {
      saveTacticSession();
      document.body.classList.remove("tactics-mode");
      if (tacticAutoTimer) { clearTimeout(tacticAutoTimer); tacticAutoTimer = null; busy = false; }
    }
    activeMode = "users"; botMode = false; freeMode = false; localMode = false; directMode = false; onlineMode = false;
    document.body.classList.remove("settings-mode", "scenario-mode", "bot-mode", "course-mode", "local-mode", "online-mode", "direct-mode", "free-mode", "tactics-mode", "planned-mode");
    document.body.classList.add("users-mode");
    $id("modeTabs").querySelectorAll("button[data-mode]").forEach(item => item.classList.toggle("on", item.dataset.mode === "users"));
    try { localStorage.setItem("ct_active_mode", "users"); } catch (_) {}
    refreshPublicUsers();
  }
  function showPlanned() {
    if (activeMode === "tactics") saveTacticSession();
    activeMode = "planned"; botMode = false; freeMode = false; localMode = false; directMode = false; onlineMode = false;
    document.body.classList.remove("settings-mode", "scenario-mode", "bot-mode", "course-mode", "local-mode", "online-mode", "direct-mode", "free-mode", "tactics-mode", "users-mode");
    document.body.classList.add("planned-mode");
    $id("modeTabs").querySelectorAll("button[data-mode]").forEach(item => item.classList.toggle("on", item.dataset.mode === "planned"));
    try { localStorage.setItem("ct_active_mode", "planned"); } catch (_) {}
  }
  const previousModeHandler = $id("modeTabs").onclick;
  $id("modeTabs").onclick = function(event) {
    const button = event.target.closest("button[data-mode]");
    if (button && button.dataset.mode === "tactics") {
      event.preventDefault();
      showTactics();
      return;
    }
    if (button && button.dataset.mode === "planned") {
      event.preventDefault();
      showPlanned();
      return;
    }
    if (button && button.dataset.mode === "users") {
      event.preventDefault();
      showUsers();
      return;
    }
    if (activeMode === "planned") document.body.classList.remove("planned-mode");
    if (activeMode === "users") document.body.classList.remove("users-mode");
    if (activeMode === "tactics") {
      saveTacticSession();
      document.body.classList.remove("tactics-mode");
      if (tacticAutoTimer) { clearTimeout(tacticAutoTimer); tacticAutoTimer = null; busy = false; }
    }
    if (previousModeHandler) previousModeHandler.call(this, event);
    const selected = event.target.closest("button[data-mode]");
    if (selected && ["settings", "tactics", "planned", "users"].includes(selected.dataset.mode)) {
      try { localStorage.setItem("ct_active_mode", selected.dataset.mode); } catch (_) {}
    }
    if (selected && selected.dataset.mode === "settings") updateAccountPanel();
  };
  window.submitUserMove = acceptTacticSan;
  if (typeof submitUserMove === "function") submitUserMove = acceptTacticSan;
  if (typeof pickMoveAt === "function") {
    const previousPickMoveAt = pickMoveAt;
    window.pickMoveAt = function(from, to) {
      if (activeMode !== "tactics") return previousPickMoveAt(from, to);
      const options = g.moves({ square: from, verbose: true }).filter(move => move.to === to);
      if (!options.length) return false;
      if (options.length > 1 && options[0].promotion) {
        pendingPromotions = options;
        $id("promotionTitle").textContent = "Choose a promotion";
        $id("promotionOptions").innerHTML = options.map(move => '<button type="button" data-promotion="' + move.promotion + '" aria-label="' + ({ q: "Queen", r: "Rook", b: "Bishop", n: "Knight" }[move.promotion] || move.promotion) + '"><span class="pc ' + g.turn() + '">' + window.pieceVisual(g.turn(), move.promotion) + "</span></button>").join("");
        $id("promotionPicker").hidden = false;
        return true;
      }
      acceptTacticSan(options[0].san);
      return true;
    };
    pickMoveAt = window.pickMoveAt;
  }
  const nativeRestoreLast = restoreLastSession;
  restoreLastSession = function() {
    let mode = "trainer";
    try { mode = localStorage.getItem("ct_active_mode") || "trainer"; } catch (_) {}
    if (["tactics", "settings", "planned", "users"].includes(mode)) { persistenceEnabled = true; return; }
    return nativeRestoreLast();
  };
  updateTacticStats();
  installVisitNotice();
  bootAccount();
})();
