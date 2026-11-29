(() => {
  "use strict";

  const glyphs = { p: "♟", n: "♞", b: "♝", r: "♜", q: "♛", k: "♚" };
  const styles = {
    "shape-soft": { family: "smooth", finish: "ivory" },
    "shape-round": { family: "round", finish: "ivory" },
    "shape-gothic": { family: "gothic", finish: "ivory" },
    "shape-french": { family: "french", finish: "ivory" },
    "shape-engraved": { family: "engraved", finish: "ivory" },
    "shape-bold": { family: "bold", finish: "ivory" },
    classic: { family: "smooth", finish: "ivory" }, staunton: { family: "smooth", finish: "ivory" },
    tall: { family: "french", finish: "ivory" }, modern: { family: "gothic", finish: "ivory" },
    regency: { family: "french", finish: "ivory" }, minimal: { family: "smooth", finish: "ivory" },
    imperial: { family: "gothic", finish: "ivory" }, cavalry: { family: "engraved", finish: "ivory" },
    club: { family: "round", finish: "ivory" }, ivory: { family: "round", finish: "porcelain" },
    outline: { family: "bold", finish: "outline" }, bold: { family: "gothic", finish: "gold" },
    wood: { family: "french", finish: "wood" }, walnut: { family: "round", finish: "walnut" },
    glass: { family: "gothic", finish: "glass" }, marble: { family: "engraved", finish: "stone" },
    tournament: { family: "bold", finish: "tournament" }
  };

  const feet = {
    smooth: '<path d="M28 84c4-5 11-7 22-7s18 2 22 7l5 7H23z"/><path d="M33 82h34"/>',
    round: '<path d="M25 82q0-8 25-8t25 8q0 8-25 8t-25-8z"/><path d="M30 82q20-5 40 0"/>',
    gothic: '<path d="M27 83l9-8h28l9 8 7 8H20z"/><path d="M31 82h38M37 77h26"/>',
    french: '<path d="M29 83q8-7 14-5l7 3 7-3q6-2 14 5l7 7H22z"/><path d="M29 84q21-5 42 0"/>',
    engraved: '<path d="M27 82q5-7 13-7h20q8 0 13 7l7 8H20z"/><path d="M27 82h46M32 78h36M24 87h52"/>',
    bold: '<path d="M22 81q28-10 56 0l5 10H17z"/><path d="M26 82q24-7 48 0"/>'
  };

  const forms = {
    smooth: {
      p: '<circle cx="50" cy="23" r="10.5"/><path d="M41 36q-8 7-4 16l5 7-5 17h26l-5-17 5-7q4-9-4-16-9 8-18 0z"/>',
      n: '<path d="M30 77q-6-13 1-24l9-10-4-8 10-8 11 2 5-13 9 6-1 12q10 8 10 17l-6 9 4 17z"/><path d="M36 46q13-7 21-23"/>',
      b: '<path d="M50 11q13 11 13 24 0 10-10 18l9 24H38l9-24q-10-8-10-18 0-13 13-24z"/><path d="m43 24 14 13-9 12"/>',
      r: '<path d="M28 20h10v10h8V20h8v10h8V20h10v19l-6 7v30H34V46l-6-7z"/><path d="M39 49h22v23H39z"/>',
      q: '<path d="m28 29 13 14 9-24 9 24 13-14-5 30H33z"/><circle cx="28" cy="25" r="4"/><circle cx="50" cy="17" r="4"/><circle cx="72" cy="25" r="4"/><path d="M37 59h26l4 16H33z"/>',
      k: '<path d="M45 13h10v9h9v8h-9v9H45v-9h-9v-8h9z"/><path d="M38 45q12 11 24 0 9 8 6 19l-4 14H36l-4-14q-3-11 6-19z"/>'
    },
    round: {
      p: '<circle cx="50" cy="24" r="11"/><path d="M39 38q-8 8-3 17l5 6-4 14h26l-4-14 5-6q5-9-3-17-11 8-22 0z"/>',
      n: '<path d="M29 77q-3-14 7-24l8-8-4-7q4-9 15-8l7-13 10 8-2 13q10 9 8 18l-7 9 4 12z"/><path d="M39 45q12-8 20-22"/>',
      b: '<path d="M50 13q15 12 14 25-1 9-11 16l11 21H36l11-21q-11-8-11-18 0-12 14-23z"/><path d="m44 26 12 12-8 11"/>',
      r: '<path d="M27 22q0-3 4-3h8v10h8V19h8v10h8V19h8q4 0 4 3v17l-6 7v30H33V46l-6-7z"/><path d="M39 50h22v21H39z"/>',
      q: '<path d="m26 29 13 13 6-19q5-10 10 0l6 19 13-13-5 30H31z"/><circle cx="26" cy="25" r="4.5"/><circle cx="42" cy="21" r="4.5"/><circle cx="58" cy="21" r="4.5"/><circle cx="74" cy="25" r="4.5"/><path d="M36 60q14-4 28 0l4 15H32z"/>',
      k: '<path d="M45 12h10v9h9v8h-9v9H45v-9h-9v-8h9z"/><path d="M34 48q5-9 16-4 11-5 16 4 7 8 2 18l-5 14H37l-5-14q-5-10 2-18z"/>'
    },
    gothic: {
      p: '<path d="M50 13 61 27 56 39 68 50 60 59 69 76H31l9-17-8-9 12-11-5-12z"/>',
      n: '<path d="M27 77 23 59 35 45 30 37 42 27 50 30 58 15 68 22 66 35 77 46 69 55 75 77z"/><path d="M35 45 56 30 65 39"/>',
      b: '<path d="M50 10 66 31 58 43 70 54 61 63 69 77H31l8-14-9-9 12-11-8-12z"/><path d="m45 27 11 12-9 11"/>',
      r: '<path d="M28 18h12v11h7V18h7v11h7V18h12v20l-7 8v31H34V46l-6-8z"/><path d="M40 51h20v19H40z"/>',
      q: '<path d="m23 30 15 10 4-17 8 13 8-13 4 17 15-10-7 31H30z"/><circle cx="23" cy="26" r="4"/><circle cx="42" cy="20" r="4"/><circle cx="50" cy="32" r="4"/><circle cx="58" cy="20" r="4"/><circle cx="77" cy="26" r="4"/><path d="M34 62h32l5 15H29z"/>',
      k: '<path d="M44 12h12v8h9v8h-9v8H44v-8h-9v-8h9z"/><path d="m31 50 9-10h20l9 10-4 12 8 15H27l8-15z"/>'
    },
    french: {
      p: '<circle cx="50" cy="23" r="9.5"/><path d="M42 35q-9 8-3 17l4 5-6 18h26l-6-18 4-5q6-9-3-17-8 8-16 0z"/>',
      n: '<path d="M28 77q-4-17 7-27l9-9-5-7q6-10 17-7l7-13 9 7-2 13q11 9 10 18l-7 9 3 16z"/><path d="M36 46q14-6 23-22M41 48l11 2"/>',
      b: '<path d="M50 9q15 12 13 26-1 10-12 18l10 22H38l10-22q-12-8-12-19 0-13 14-25z"/><path d="m45 22 11 14-8 12"/>',
      r: '<path d="M29 18h9v11h7V18h10v11h7V18h9v20l-6 8v31H35V46l-6-8z"/><path d="M39 51h22M39 58h22M39 65h22"/>',
      q: '<path d="m27 30 13 12 10-25 10 25 13-12-5 30H32z"/><circle cx="27" cy="26" r="4"/><circle cx="50" cy="17" r="4"/><circle cx="73" cy="26" r="4"/><path d="M36 61q14-5 28 0l4 15H32z"/>',
      k: '<path d="M46 11h8v10h10v8H54v10h-8V29H36v-8h10z"/><path d="M36 48q7-8 14-2 7-6 14 2 6 7 3 18l-4 14H37l-4-14q-3-11 3-18z"/>'
    },
    engraved: {
      p: '<circle cx="50" cy="24" r="10"/><path d="M41 37q-7 8-3 16l5 7-5 15h24l-5-15 5-7q4-9-3-16-9 7-18 0z"/><path d="M44 57h12"/>',
      n: '<path d="M29 77q-4-15 6-25l9-9-5-7 10-9 10 3 6-14 9 7-1 13q10 8 9 18l-7 9 4 14z"/><path d="M36 46q14-8 23-23M41 50h10"/>',
      b: '<path d="M50 12q13 10 13 23 0 10-10 18l10 22H37l10-22q-10-8-10-18 0-13 13-23z"/><circle cx="50" cy="34" r="8"/><path d="m44 29 12 11"/>',
      r: '<path d="M29 21h11v9h7v-9h7v9h7v-9h11v18l-6 7v31H35V46l-6-7z"/><path d="M39 50h22v21H39z"/><path d="M43 55v11M50 53v14M57 55v11"/>',
      q: '<path d="m27 29 12 13 11-23 11 23 12-13-5 30H32z"/><circle cx="27" cy="25" r="4"/><circle cx="50" cy="18" r="4"/><circle cx="73" cy="25" r="4"/><path d="M37 61h26l4 15H33zM43 65h14"/>',
      k: '<path d="M45 12h10v8h9v8h-9v8H45v-8h-9v-8h9z"/><path d="M38 46q12 10 24 0 7 8 4 18l-4 14H38l-4-14q-3-10 4-18z"/><path d="M42 69h16"/>'
    },
    bold: {
      p: '<circle cx="50" cy="22" r="11"/><path d="M39 36q-9 8-3 18l4 6-5 17h30l-5-17 4-6q6-10-3-18-11 8-22 0z"/>',
      n: '<path d="M27 78q-4-17 8-27l7-8-4-8 12-9 11 3 7-14 10 9-2 13q10 9 8 18l-7 9 4 14z"/><path d="M37 45q14-7 23-23"/>',
      b: '<path d="M50 10q16 12 14 27-1 10-12 18l11 22H37l11-22q-12-8-12-19 0-14 14-26z"/><circle cx="50" cy="36" r="7"/><path d="M48 31h4v10h-4z"/>',
      r: '<path d="M26 18h12v11h8V18h8v11h8V18h12v21l-6 8v31H32V47l-6-8z"/><path d="M38 50h24v23H38z"/>',
      q: '<path d="m22 29 16 13 4-22 8 13 8-13 4 22 16-13-7 33H29z"/><circle cx="22" cy="25" r="4.5"/><circle cx="42" cy="20" r="4.5"/><circle cx="50" cy="31" r="4.5"/><circle cx="58" cy="20" r="4.5"/><circle cx="78" cy="25" r="4.5"/><path d="M33 63h34l5 14H28z"/>',
      k: '<path d="M44 10h12v9h10v9H56v9H44v-9H34v-9h10z"/><path d="M33 48q17 14 34 0l7 30H26z"/>'
    }
  };

  const detailLines = {
    p: '<path d="M43 24h.2"/>',
    n: '<circle cx="62" cy="35" r="2.2" fill="currentColor"/><path d="M34 66h29"/>',
    b: '<path d="m45 25 10 13-8 10"/>',
    r: '<path d="M36 45h28M40 69h20"/>',
    q: '<path d="M37 53h26M41 67h18"/>',
    k: '<path d="M45 26h10M39 69h22"/>'
  };

  const palettes = {
    ivory: { w: ["#fffdf2", "#d1c09c"], b: ["#596052", "#151a15"], edge: { w: "#75664c", b: "#080b09" } },
    porcelain: { w: ["#ffffff", "#d6d5cf"], b: ["#454b4b", "#111616"], edge: { w: "#827e70", b: "#080b0b" } },
    slate: { w: ["#f2f7fa", "#9badbf"], b: ["#566a7d", "#182634"], edge: { w: "#596a79", b: "#0e1821" } },
    gold: { w: ["#fff0b2", "#b78228"], b: ["#544632", "#15120d"], edge: { w: "#684815", b: "#0d0a06" } },
    wood: { w: ["#f4d5a0", "#a66736"], b: ["#70452b", "#26150d"], edge: { w: "#70401e", b: "#140b06" } },
    walnut: { w: ["#edcf9c", "#98623b"], b: ["#63432f", "#211610"], edge: { w: "#684322", b: "#120b07" } },
    glass: { w: ["#f2ffff", "#87bed2"], b: ["#7897aa", "#263d50"], edge: { w: "#e9fbff", b: "#162b3a" } },
    stone: { w: ["#f3f3ed", "#9da4a3"], b: ["#626a68", "#202625"], edge: { w: "#6e7472", b: "#111615" } },
    tournament: { w: ["#fff8dc", "#cfb777"], b: ["#42483e", "#10140f"], edge: { w: "#675b3b", b: "#090b08" } },
    outline: { w: ["#fffdf4", "#fffdf4"], b: ["#222922", "#222922"], edge: { w: "#fffdf4", b: "#222922" } }
  };

  function styleConfig(id) { return styles[id] || styles.classic; }
  function escapeId(value) { return String(value || "piece").replace(/[^a-z\d_-]/gi, "-"); }
  function pieceVisual(color, type, instance, override) {
    color = color === "w" ? "w" : "b";
    type = String(type || "p").toLowerCase();
    const selected = override || document.body.dataset.pieceSet || "classic";
    const config = styleConfig(selected);
    if (config.family === "glyph") return (glyphs[type] || glyphs.p) + "︎";
    const form = forms[config.family]?.[type];
    if (!form) return (glyphs[type] || glyphs.p) + "︎";
    const colors = palettes[config.finish] || palettes.ivory;
    const key = escapeId(`${instance || "piece"}-${selected}-${color}-${type}`);
    const stops = colors[color];
    const edge = colors.edge[color];
    const familyBase = feet[config.family];
    const details = detailLines[type] || "";
    const outline = config.finish === "outline";
    const silhouette = { tall:"translate(7 0) scale(.86 1.04)", geometric:"translate(-1 -1) scale(1.02 1.03)", regency:"scale(.98 1)", minimal:"translate(6 2) scale(.88 .96)", imperial:"translate(-3 -1) scale(1.06 1.02)", cavalry:"translate(-2 0) scale(1.04 1)", club:"translate(-4 3) scale(1.08 .96)" }[config.family] || "";
    return `<span class="piece-art-wrap"><svg class="piece-art shape-${config.family} finish-${config.finish}" data-finish="${config.finish}" viewBox="0 0 100 100" aria-hidden="true" focusable="false"><defs><linearGradient id="${key}-fill" x1="0" y1="0" x2=".18" y2="1"><stop offset="0" stop-color="${stops[0]}"/><stop offset=".46" stop-color="${stops[0]}"/><stop offset="1" stop-color="${stops[1]}"/></linearGradient></defs><g transform="${silhouette}"><g class="piece-body" fill="url(#${key}-fill)" stroke="${edge}" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round">${form}${familyBase}</g><g class="piece-engraving" fill="none" stroke="${edge}" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round">${details}</g>${outline ? `<g class="piece-outline" fill="none" stroke="${edge}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">${form}${familyBase}</g>` : ""}</g><path class="piece-glint" d="M${config.family === "geometric" ? "38 28l5 6" : "38 29c2-5 5-8 9-11"}" fill="none" stroke="rgba(255,255,255,.58)" stroke-width="2" stroke-linecap="round"/></svg></span>`;
  }

  window.pieceVisual = pieceVisual;
  window.pieceStyleNames = Object.keys(styles);
})();
