/*
 * GrowthPoint 商談デモ ストーリーレイヤー - スポットライト描画
 * 既存画面のDOMには一切書き込まず、document.body直下に独立した
 * オーバーレイ要素を追加するだけ。クリックの許可/ブロック判定は
 * engine.js側が担当し、ここは純粋に見た目（pointer-events: none）。
 */
(function () {
  "use strict";

  var dimEl = null;
  var ringEl = null;
  var labelEl = null;
  var currentTarget = null;
  var currentLabelText = null;

  function ensureEls() {
    if (dimEl) return;
    dimEl = document.createElement("div");
    dimEl.id = "story-spotlight-dim";
    document.body.appendChild(dimEl);

    ringEl = document.createElement("div");
    ringEl.id = "story-spotlight-ring";
    document.body.appendChild(ringEl);

    labelEl = document.createElement("div");
    labelEl.id = "story-spotlight-label";
    document.body.appendChild(labelEl);
  }

  function reposition() {
    if (!currentTarget || !document.body.contains(currentTarget)) return;
    var r = currentTarget.getBoundingClientRect();
    var pad = 6;
    var top = Math.max(r.top - pad, 0);
    var left = Math.max(r.left - pad, 0);
    var width = r.width + pad * 2;
    var height = r.height + pad * 2;

    dimEl.style.top = top + "px";
    dimEl.style.left = left + "px";
    dimEl.style.width = width + "px";
    dimEl.style.height = height + "px";

    ringEl.style.top = top + "px";
    ringEl.style.left = left + "px";
    ringEl.style.width = width + "px";
    ringEl.style.height = height + "px";

    if (currentLabelText) {
      labelEl.style.display = "inline-block";
      labelEl.textContent = currentLabelText;
      var labelHeight = 34;
      if (top > labelHeight + 12) {
        labelEl.style.top = top - labelHeight - 8 + "px";
      } else {
        labelEl.style.top = top + height + 8 + "px";
      }
      labelEl.style.left = left + "px";
    } else {
      labelEl.style.display = "none";
    }
  }

  function show(target, opts) {
    ensureEls();
    currentTarget = target;
    currentLabelText = (opts && opts.label) || null;
    dimEl.style.display = "block";
    ringEl.style.display = "block";
    reposition();
  }

  function hide() {
    currentTarget = null;
    currentLabelText = null;
    if (dimEl) dimEl.style.display = "none";
    if (ringEl) ringEl.style.display = "none";
    if (labelEl) labelEl.style.display = "none";
  }

  function nudge() {
    if (!ringEl || ringEl.style.display === "none") return;
    ringEl.classList.remove("story-spotlight-ring--nudge");
    // 強制リフローしてアニメーションを再トリガーする
    void ringEl.offsetWidth;
    ringEl.classList.add("story-spotlight-ring--nudge");
  }

  window.addEventListener("resize", reposition);
  // テーブルの内部スクロール等も拾うためcaptureフェーズで監視する
  document.addEventListener("scroll", reposition, true);

  window.GPSpotlight = {
    show: show,
    hide: hide,
    reposition: reposition,
    nudge: nudge
  };
})();
