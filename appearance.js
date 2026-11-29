(() => {
  "use strict";
  const glyphs={p:"♟",n:"♞",b:"♝",r:"♜",q:"♛",k:"♚"};
  function pieceVisual(color,type){ return (glyphs[String(type||"p").toLowerCase()]||glyphs.p)+"︎"; }
  window.pieceVisual=pieceVisual;
  window.pieceStyleNames=["classic"];
})();
