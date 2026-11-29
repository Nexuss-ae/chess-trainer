(() => {
  "use strict";

  const glyphs = { p: "♟", n: "♞", b: "♝", r: "♜", q: "♛", k: "♚" };
  const styles = {
    classic: { family: "staunton", finish: "ivory" },
    staunton: { family: "staunton", finish: "ivory" },
    tall: { family: "tall", finish: "ivory" },
    modern: { family: "geometric", finish: "ivory" },
    regency: { family: "regency", finish: "ivory" },
    minimal: { family: "minimal", finish: "ivory" },
    imperial: { family: "imperial", finish: "ivory" },
    cavalry: { family: "cavalry", finish: "ivory" },
    club: { family: "club", finish: "ivory" },
    ivory: { family: "staunton", finish: "porcelain" },
    outline: { family: "geometric", finish: "outline" },
    bold: { family: "imperial", finish: "gold" },
    wood: { family: "regency", finish: "wood" },
    walnut: { family: "club", finish: "walnut" },
    glass: { family: "geometric", finish: "glass" },
    marble: { family: "imperial", finish: "stone" },
    tournament: { family: "minimal", finish: "tournament" }
  };

  const feet = {
    staunton: '<path d="M27 83c4-3 9-4 13-5h20c4 1 9 2 13 5l5 7H22z"/><path d="M31 82h38M35 77h30"/>',
    geometric: '<path d="M29 82h42l8 9H21z"/><path d="M32 78h36l3 4H29z"/>',
    regency: '<path d="M30 84c2-4 7-5 12-6h16c5 1 10 2 12 6l8 6H22z"/><path d="M30 83h40M35 78h30M25 89h50"/>',
    tall: '<path d="M34 84h32l5 7H29z"/><path d="M37 80h26"/>',
    minimal: '<path d="M28 84h44l5 7H23z"/>',
    imperial: '<path d="M27 83c5-5 11-6 17-6h12c6 0 12 1 17 6l6 8H21z"/><path d="M29 83h42M34 78h32M25 88h50"/>',
    cavalry: '<path d="M26 83c5-4 10-5 16-5h16c6 0 11 1 16 5l6 8H20z"/><path d="M32 82h36M37 77h26"/>',
    club: '<path d="M25 81q25-10 50 0l7 10H18z"/><path d="M29 82q21-7 42 0"/>'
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
      p: '<path d="M50 13 62 25 56 38 68 49 61 59 68 75H32l7-16-7-10 12-11-6-13z"/>',
      n: '<path d="M27 77 24 58 35 45 31 37 42 28 51 30 57 17 68 23 67 36 76 45 70 55 74 77z"/><path d="M35 44 54 31 64 39"/>',
      b: '<path d="M50 12 66 31 59 44 69 55 61 62 67 76H33l6-14-8-7 10-11-7-13z"/>',
      r: '<path d="M29 20h13v11h8V20h9v11h12v13l-7 7v24H36V51l-7-7z"/>',
      q: '<path d="m26 27 16 15 8-25 8 25 16-15-7 31H33z"/><circle cx="26" cy="23" r="4"/><circle cx="50" cy="14" r="4"/><circle cx="74" cy="23" r="4"/>',
      k: '<path d="M45 13h10v9h11v9H55v9H45v-9H34v-9h11z"/><path d="m32 49 9-8h18l9 8-3 14 8 13H27l8-13z"/>'
    },
    regency: {
      p: '<circle cx="50" cy="24" r="11"/><path d="M40 38c-7 6-8 13-3 19l-3 17h32l-3-17c5-6 4-13-3-19-2 5-5 7-10 7s-8-2-10-7z"/>',
      n: '<path d="M29 77c-5-10-5-18 1-26l8-9-5-7 10-7 11 3 5-13 9 7-1 12 8 11-5 11 5 18z"/><path d="M35 45c9-3 18-11 22-22M39 48l12 2"/>',
      b: '<path d="M50 13c11 10 16 19 13 27-2 7-8 12-12 17l10 17H39l10-17c-6-6-12-11-12-19 0-8 5-17 13-25z"/><path d="m45 24 11 15-9 10"/>',
      r: '<path d="M29 21h10v10h7V21h8v10h7V21h10v18l-6 7v29H35V46l-6-7z"/><path d="M40 50h20M40 57h20M40 64h20"/>',
      q: '<path d="m28 27 12 13 10-22 10 22 12-13-5 31H33z"/><circle cx="28" cy="24" r="4"/><circle cx="50" cy="16" r="4"/><circle cx="72" cy="24" r="4"/><path d="M38 58h24l6 18H32z"/>',
      k: '<path d="M46 12h8v10h10v8H54v10h-8V30H36v-8h10z"/><path d="M36 46c-4 8-3 16 1 22l-3 8h32l-3-8c4-6 5-14 1-22-4 5-9 7-14 7s-10-2-14-7z"/>'
    },
    tall: {
      p: '<circle cx="50" cy="19" r="8.5"/><path d="M43 29q-8 6-3 15l5 6-4 23h18l-4-23 5-6q5-9-3-15-7 8-14 0z"/>',
      n: '<path d="M40 75 34 58 39 43 35 35 47 25 56 27 62 14 70 20 68 33 76 44 70 54 73 75z"/><path d="M41 43q13-9 22-22"/>',
      b: '<path d="M50 9q14 14 10 27l-6 13 8 23H38l8-23-6-13Q36 23 50 9z"/><path d="m47 19 8 12-7 10"/>',
      r: '<path d="M36 15h8v10h6V15h8v10h6V15h8v20l-5 6v31H41V41l-5-6z"/>',
      q: '<path d="m33 25 10 15 7-26 7 26 10-15-3 29H36z"/><circle cx="33" cy="21" r="3"/><circle cx="50" cy="12" r="3"/><circle cx="67" cy="21" r="3"/><path d="M41 54h18l5 20H36z"/>',
      k: '<path d="M46 11h8v9h8v7h-8v8h-8v-8h-8v-7h8z"/><path d="M42 42q8 8 16 0l8 12-4 19H38l-4-19z"/>'
    },
    minimal: {
      p: '<circle cx="50" cy="23" r="9"/><path d="M42 35q-7 7-2 15l4 5-5 17h22l-5-17 4-5q5-8-2-15-8 7-16 0z"/>',
      n: '<path d="M30 73 29 57 40 44 38 36 49 28 58 31 62 21 69 27 66 39 74 49 69 56 72 73z"/>',
      b: '<path d="M50 15 62 34 56 45 63 57 59 72H41l-4-15 7-12-6-11z"/><path d="m47 27 7 10-6 9"/>',
      r: '<path d="M34 24h10v8h12v-8h10v15l-5 5v29H39V44l-5-5z"/>',
      q: '<path d="m32 29 12 13 6-22 6 22 12-13-4 25H36z"/><circle cx="32" cy="25" r="3"/><circle cx="50" cy="20" r="3"/><circle cx="68" cy="25" r="3"/>',
      k: '<path d="M46 16h8v9h8v7h-8v8h-8v-8h-8v-7h8z"/><path d="M40 45q10 8 20 0l7 27H33z"/>'
    },
    imperial: {
      p: '<circle cx="50" cy="22" r="10"/><path d="M39 36q-7 8-1 16l4 6-5 16h26l-5-16 4-6q6-9-2-16-4 7-10 7t-11-7z"/><path d="M42 55h16"/>',
      n: '<path d="M28 76q-5-17 7-28l-4-9 11-8 10 3 5-16 10 7-1 12 11 10-5 12 4 17z"/><path d="M36 46q15-8 22-24M40 49l13 1"/>',
      b: '<path d="M50 11q16 14 13 27-2 8-10 15l9 22H38l10-22q-9-8-10-16-1-13 12-26z"/><path d="m43 25 14 14-8 11"/>',
      r: '<path d="M28 18h11v11h7V18h8v11h7V18h11v20l-6 7v30H34V45l-6-7z"/><path d="M38 49h24M38 56h24M38 63h24"/>',
      q: '<path d="m25 28 14 14 11-27 11 27 14-14-5 31H30z"/><circle cx="25" cy="24" r="4"/><circle cx="50" cy="12" r="4"/><circle cx="75" cy="24" r="4"/><path d="M35 59h30l5 16H30z"/>',
      k: '<path d="M44 12h12v8h8v8h-8v9H44v-9h-8v-8h8z"/><path d="M35 45q15 13 30 0l5 29H30z"/>'
    },
    cavalry: {
      p: '<circle cx="50" cy="25" r="10"/><path d="M42 38q-8 7-3 16l4 6-4 15h22l-4-15 4-6q5-10-3-16-8 8-16 0z"/>',
      n: '<path d="M26 76q-2-12 8-22l-4-12 10-12 10 4 8-15 10 6-1 12q12 8 11 18l-7 6 3 15z"/><path d="M38 44q11-8 21-25M43 47l12 2"/><circle cx="62" cy="35" r="2.4" fill="currentColor"/>',
      b: '<path d="M50 13q12 10 12 23 0 10-9 18l9 23H38l10-23q-10-8-10-18 0-13 12-23z"/><path d="M50 19v25"/>',
      r: '<path d="M30 23h10v9h7v-9h7v9h7v-9h10v17l-6 7v29H36V47l-6-7z"/><path d="M40 52h20v18H40z"/>',
      q: '<path d="m29 27 12 15 9-24 9 24 12-15-5 31H34z"/><circle cx="29" cy="23" r="4"/><circle cx="50" cy="16" r="4"/><circle cx="71" cy="23" r="4"/><path d="M38 59h24l4 16H34z"/>',
      k: '<path d="M46 14h8v9h9v8h-9v8h-8v-8h-9v-8h9z"/><path d="M38 44q12 10 24 0l6 30H32z"/>'
    },
    club: {
      p: '<circle cx="50" cy="25" r="11"/><path d="M39 39q-9 8-3 18l4 7-5 13h30l-5-13 4-7q6-10-3-18-11 9-22 0z"/>',
      n: '<path d="M27 76q-5-14 4-24l8-8-4-7 12-9 10 4 5-14 10 8-2 13 9 12-7 12 4 13z"/><path d="M36 46q13-8 23-24M40 50h11"/>',
      b: '<path d="M50 14q13 9 13 22-1 11-10 18l11 22H36l11-22q-10-8-10-18 0-13 13-22z"/><path d="m44 28 12 13-8 10"/>',
      r: '<path d="M29 20h12v9h8v-9h9v9h8v-9h9v18l-6 6v31H35V44l-6-6z"/><path d="M38 49h24v23H38z"/>',
      q: '<path d="m26 27 14 15 10-24 10 24 14-15-6 32H32z"/><circle cx="26" cy="23" r="4"/><circle cx="50" cy="16" r="4"/><circle cx="74" cy="23" r="4"/><path d="M36 59h28l5 16H31z"/>',
      k: '<path d="M44 15h12v8h9v8h-9v8H44v-8h-9v-8h9z"/><path d="M34 45q16 13 32 0l6 29H28z"/>'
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
