/*
 * GrowthPoint 商談デモ ストーリーレイヤー - 起動エントリ
 * この1本を含めるかどうかだけで、ストーリーレイヤーの有無を切り替えられる。
 * index.html からこのファイル（と他のstory-layer/*.js、story-layer.css）を
 * 外せば、素の12画面モックに完全に戻る。
 */
(function () {
  "use strict";

  function boot() {
    if (!window.GPMock || !window.GPMock.router || !window.STORY_SCRIPT) {
      // 万一読み込み順が崩れた場合でも、GP本体の動作は妨げない
      window.console && window.console.warn && window.console.warn("story-layer: 起動に必要なオブジェクトが見つかりません。ストーリーレイヤーは無効化されます。");
      return;
    }
    window.GPStoryEngine.start();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    // main.js の DOMContentLoaded ハンドラより後に評価される前提だが、念のため保険をかける
    boot();
  }
})();
