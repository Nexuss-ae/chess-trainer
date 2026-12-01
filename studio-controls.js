/* Appearance settings shared by the playing board and its previews. */
window.TrainerAppearance = (() => {
  const collections = [
    {id: "classic", name: "Neo"},
    {id: "ink", name: "Classic Ink"}
  ];
  const accentPresets = [
    ["Leaf", "#81b64c"], ["Sea glass", "#66cbb9"], ["Sky", "#76aeed"],
    ["Lilac", "#bc9aee"], ["Rose", "#eb92af"], ["Amber", "#e7ae65"]
  ];
  const defaultAccent = "#81b64c";
  const defaultSurface = "#262421";
  const validColor = value => /^#[0-9a-f]{6}$/i.test(value);
  let collection = "classic";

  function piecePath(side, type, set = collection) {
    const piece = side + type;
    if (set === "ink") {
      const extension = side === "w" ? ".svg" : ".png";
      return "./assets/pieces/ink/" + piece + extension + "?v=7.5.2";
    }
    return "./assets/pieces/" + piece + ".png?v=7.5.2";
  }

  function contrastText(hex) {
    const channels = hex.match(/[\da-f]{2}/gi).map(pair => parseInt(pair,16)/255);
    const [r,g,b] = channels.map(v => v<=0.04045 ? v/12.92 : ((v+0.055)/1.055)**2.4);
    return 0.2126*r + 0.7152*g + 0.0722*b > 0.179 ? "#000000" : "#ffffff";
  }

  function syncRange(input) {
    const percentage = 100 * (input.valueAsNumber - Number(input.min)) / (Number(input.max)-Number(input.min));
    input.style.setProperty("--range-fill", percentage+"%");
    input.setAttribute("aria-valuetext", input.value+"%");
  }

  function attach(design, save) {
    const body = document.body;
    const get = id => document.getElementById(id);
    const transparency = get("boardTransparency");
    const accent = get("interfaceAccent");
    const tint = get("interfaceTint");
    const pieceLibrary = get("collectionChoices");
    const presetRow = get("accentPresets");

    function selectPieces(value) {
      collection = value === "ink" ? "ink" : "classic";
      design.pieces = collection;
      body.dataset.pieceCollection = collection;
      for (const img of document.querySelectorAll("img.chess-piece[data-piece]")) {
        const [side,type] = img.dataset.piece;
        const path = piecePath(side,type);
        if (img.getAttribute("src") !== path) img.src = path;
      }
      for (const button of pieceLibrary.children)
        button.setAttribute("aria-pressed", String(button.dataset.collection === collection));
    }

    for (const set of collections) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "collection-choice";
      button.dataset.collection = set.id;
      const sample = document.createElement("span");
      sample.className = "collection-sample";
      for (const [side,type] of [["w","n"],["b","q"],["w","k"]]) {
        const img = new Image(150,150);
        img.alt = "";
        img.src = piecePath(side,type,set.id);
        sample.append(img);
      }
      const label = document.createElement("strong");
      label.textContent = set.name;
      button.append(sample,label);
      button.addEventListener("click", () => { selectPieces(set.id); save(); });
      pieceLibrary.append(button);
    }

    function syncBoard() {
      const value = Number(design.transparency);
      design.transparency = Number.isFinite(value) ? Math.min(100,Math.max(0,Math.round(value))) : 0;
      transparency.value = design.transparency;
      get("boardTransparencyValue").value = design.transparency+"%";
      body.style.setProperty("--tile-opacity", String((100-design.transparency)/100));
      body.toggleAttribute("data-layered-tiles", design.transparency > 0 || body.dataset.material === "gloss");
      body.toggleAttribute("data-board-clear",design.transparency > 0);
      syncRange(transparency);
    }
    transparency.addEventListener("input", () => { design.transparency=transparency.valueAsNumber; syncBoard(); save(); });
    function syncInterface() {
      const customAccent = validColor(design.uiAccent);
      const customTint = validColor(design.uiTint);
      accent.value = customAccent ? design.uiAccent : defaultAccent;
      tint.value = customTint ? design.uiTint : defaultSurface;
      body.toggleAttribute("data-ui-accent",customAccent);
      body.toggleAttribute("data-ui-tint",customTint);
      body.style.setProperty("--ui-accent",accent.value);
      body.style.setProperty("--ui-on-accent",contrastText(accent.value));
      body.style.setProperty("--ui-tint",tint.value);
      const layer = get("pageBackgroundLayer");
      body.style.setProperty("--studio-backdrop",getComputedStyle(layer).background);
      get("accentHex").textContent=accent.value.toUpperCase();
      get("tintHex").textContent=tint.value.toUpperCase();
      for (const button of presetRow.children)
        button.setAttribute("aria-pressed",String(accent.value===button.dataset.color));
    }
    for (const [name,color] of accentPresets) {
      const button=document.createElement("button");
      button.type="button";
      button.className="accent-swatch";
      button.dataset.color=color;
      button.style.setProperty("--swatch",color);
      button.style.setProperty("--swatch-ink",contrastText(color));
      button.setAttribute("aria-label",name);
      button.title=name;
      button.addEventListener("click",()=>{design.uiAccent=color; syncInterface(); save();});
      presetRow.append(button);
    }
    accent.addEventListener("input",()=>{design.uiAccent=accent.value;syncInterface();save();});
    tint.addEventListener("input",()=>{design.uiTint=tint.value;syncInterface();save();});
    get("resetInterface").addEventListener("click",()=>{delete design.uiAccent;delete design.uiTint;syncInterface();save();});

    for (const input of document.querySelectorAll('input[type="range"]')) {
      syncRange(input);
      if(input!==transparency) input.addEventListener("input",()=>syncRange(input));
    }
    selectPieces(design.pieces);
    syncInterface();
    syncBoard();
    return {syncBoard};
  }
  return {attach, piecePath, syncRange};
})();