/*
 * GrowthPoint デモモック - 画面幅ウォッチャー
 *
 * 本文カラム（#gp-main-content）の「実際の幅」を測って、<html> に
 *   gp-lt-1080 / gp-lt-900 / gp-lt-720 / gp-lt-560 / gp-lt-480
 * のクラスを付ける。css/responsive.css がこのクラスにぶら下がる。
 *
 * なぜビューポート幅(@media)ではなく実測かというと、本文カラムの幅は
 *   ビューポート幅 − サイドナビ(240px) − ストーリーパネル(380px or 40px)
 * で決まり、同じビューポート幅でもストーリーレイヤーの開閉で
 * 300px以上変わるため。@media では両方の状態を正しく拾えない。
 * （container query は position:fixed のモーダルを巻き込むため不採用）
 */
(function () {
  "use strict";

  var BREAKPOINTS = [1080, 900, 720, 560, 480];
  var rootEl = document.documentElement;
  var lastWidth = -1;

  function apply(width) {
    if (!width || Math.abs(width - lastWidth) < 1) {
      return;
    }
    lastWidth = width;
    for (var i = 0; i < BREAKPOINTS.length; i++) {
      var bp = BREAKPOINTS[i];
      var cls = "gp-lt-" + bp;
      if (width < bp) {
        rootEl.classList.add(cls);
      } else {
        rootEl.classList.remove(cls);
      }
    }
  }

  function measure(el) {
    apply(el.getBoundingClientRect().width);
  }

  function start() {
    var el = document.getElementById("gp-main-content");
    if (!el) {
      // レイアウトシェル描画前に呼ばれた場合は次フレームで再試行
      window.requestAnimationFrame(start);
      return;
    }
    measure(el);
    if (window.ResizeObserver) {
      new window.ResizeObserver(function () {
        measure(el);
      }).observe(el);
    }
    // ResizeObserver 非対応ブラウザ用のフォールバック
    window.addEventListener("resize", function () {
      measure(el);
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start);
  } else {
    start();
  }
})();
