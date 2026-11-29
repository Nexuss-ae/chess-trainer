(() => {
  "use strict";

  const glyphs = { p: "♟", n: "♞", b: "♝", r: "♜", q: "♛", k: "♚" };
  const styles = {
    classic: { family: "glyph", finish: "classic" },
    staunton: { family: "staunton", finish: "ivory" },
    modern: { family: "geometric", finish: "slate" },
    ivory: { family: "staunton", finish: "porcelain" },
    outline: { family: "geometric", finish: "outline" },
    bold: { family: "staunton", finish: "gold" },
    wood: { family: "regency", finish: "wood" },
    walnut: { family: "staunton", finish: "walnut" },
    regency: { family: "regency", finish: "gold" },
    glass: { family: "geometric", finish: "glass" },
    marble: { family: "regency", finish: "stone" },
    tournament: { family: "geometric", finish: "tournament" }
  };

  const feet = {
    staunton: '<path d="M27 83c4-3 9-4 13-5h20c4 1 9 2 13 5l5 7H22z"/><path d="M31 82h38M35 77h30"/>',
    geometric: '<path d="M29 82h42l8 9H21z"/><path d="M32 78h36l3 4H29z"/>',
    regency: '<path d="M30 84c2-4 7-5 12-6h16c5 1 10 2 12 6l8 6H22z"/><path d="M30 83h40M35 78h30M25 89h50"/>'
  };

  const forms = {
    staunton: {
      p: '<circle cx="50" cy="24" r="10.5"/><path d="M41 37c-5 3-7 8-5 13l4 7-5 17h30l-5-17 4-7c2-5 0-10-5-13-2 4-5 6-9 6s-7-2-9-6z"/>',
      n: '<path d="M31 77c-5-8-7-15-5-22l7-11-4-6 8-8 11-1 4-10 9 4 2 11 9 9-2 12 5 10-7 12z"/><path d="M34 47c9-4 17-11 22-22"/>',
      b: '<path d="M50 14c9 8 14 17 13 25-1 7-6 12-10 17l8 18H39l8-18c-5-5-10-10-10-17 0-8 5-17 13-25z"/><path d="M45 25l10 13-8 9"/>',
      r: '<path d="M31 22h9v9h7v-9h7v9h7v-9h9v18l-6 6v29H37V46l-6-6z"/><path d="M39 49h22v23H39z"/>',
      q: '<path d="M30 28l12 16 8-23 8 23 12-16-5 31H35z"/><circle cx="30" cy="25" r="4"/><circle cx="50" cy="18" r="4"/><circle cx="70" cy="25" r="4"/><path d="M38 59h24l3 15H35z"/>',
      k: '<path d="M44 18h12v7h9v8h-9v8h-12v-8h-9v-8h9z"/><path d="M38 44c-5 6-7 13-5 19l5 13h24l5-13c2-6 0-13-5-19-4 4-8 6-12 6s-8-2-12-6z"/>'
    },
    geometric: {
      p: '<path d="M50 13 62 25 56 38 68 49 61 59 68 75H32l7-16-7-10 12-11-6-13z"/><path d="M42 38h16"/>',
      n: '<path d="M27 77 24 58 35 45 31 37 42 28 51 30 57 17 68 23 67 36 76 45 70 55 74 77z"/><path d="M35 44 54 31 64 39"/><path d="M48 39l5 2"/>',
      b: '<path d="M50 12 66 31 59 44 69 55 61 62 67 76H33l6-14-8-7 10-11-7-13z"/><path d="m45 28 11 12-9 10"/>',
      r: '<path d="M29 20h13v11h8V20h9v11h12v13l-7 7v24H36V51l-7-7z"/><path d="M40 52h20v18H40z"/>',
      q: '<path d="m26 27 16 15 8-25 8 25 16-15-7 31H33z"/><path d="M38 58h24l7 18H31z"/><circle cx="26" cy="23" r="4"/><circle cx="50" cy="14" r="4"/><circle cx="74" cy="23" r="4"/>',
      k: '<path d="M45 13h10v9h11v9H55v9H45v-9H34v-9h11z"/><path d="m32 49 9-8h18l9 8-3 14 8 13H27l8-13z"/>'
    },
    regency: {
      p: '<circle cx="50" cy="24" r="11"/><path d="M40 38c-7 6-8 13-3 19l-3 17h32l-3-17c5-6 4-13-3-19-2 5-5 7-10 7s-8-2-10-7z"/><path d="M42 59h16"/>',
      n: '<path d="M29 77c-5-10-5-18 1-26l8-9-5-7 10-7 11 3 5-13 9 7-1 12 8 11-5 11 5 18z"/><path d="M35 45c9-3 18-11 22-22M39 48l12 2"/>',
      b: '<path d="M50 13c11 10 16 19 13 27-2 7-8 12-12 17l10 17H39l10-17c-6-6-12-11-12-19 0-8 5-17 13-25z"/><path d="m45 24 11 15-9 10M43 55h14"/>',
      r: '<path d="M29 21h10v10h7V21h8v10h7V21h10v18l-6 7v29H35V46l-6-7z"/><path d="M40 50h20M40 57h20M40 64h20"/>',
      q: '<path d="m28 27 12 13 10-22 10 22 12-13-5 31H33z"/><path d="M38 58h24l6 18H32z"/><circle cx="28" cy="24" r="4"/><circle cx="50" cy="16" r="4"/><circle cx="72" cy="24" r="4"/>',
      k: '<path d="M46 12h8v10h10v8H54v10h-8V30H36v-8h10z"/><path d="M36 46c-4 8-3 16 1 22l-3 8h32l-3-8c4-6 5-14 1-22-4 5-9 7-14 7s-10-2-14-7z"/>'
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
    return `<span class="piece-art-wrap"><svg class="piece-art shape-${config.family} finish-${config.finish}" data-finish="${config.finish}" viewBox="0 0 100 100" aria-hidden="true" focusable="false"><defs><linearGradient id="${key}-fill" x1="0" y1="0" x2=".18" y2="1"><stop offset="0" stop-color="${stops[0]}"/><stop offset=".46" stop-color="${stops[0]}"/><stop offset="1" stop-color="${stops[1]}"/></linearGradient></defs><g class="piece-body" fill="url(#${key}-fill)" stroke="${edge}" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round">${form}${familyBase}</g><g class="piece-engraving" fill="none" stroke="${edge}" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round">${details}</g>${outline ? `<g class="piece-outline" fill="none" stroke="${edge}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">${form}${familyBase}</g>` : ""}<path class="piece-glint" d="M${config.family === "geometric" ? "38 28l5 6" : "38 29c2-5 5-8 9-11"}" fill="none" stroke="rgba(255,255,255,.58)" stroke-width="2" stroke-linecap="round"/></svg></span>`;
  }

  window.pieceVisual = pieceVisual;
  window.pieceStyleNames = Object.keys(styles);
})();
