/*
 * GrowthPoint デモモック - エントリーポイント
 * 全スクリプト読み込み後、レイアウトシェルを1度だけ描画してルーターを起動する。
 */
(function () {
  "use strict";

  document.addEventListener("DOMContentLoaded", function () {
    var appRoot = document.getElementById("app-root");
    window.GPMock.layout.renderShell(appRoot);
    window.GPMock.router.init();
  });
})();
