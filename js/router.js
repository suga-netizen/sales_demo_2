/*
 * GrowthPoint デモモック - ハッシュルーター
 * 画面は screens/*.js が window.GPMock.registerScreen() で登録する。
 * ページ遷移は一瞬（ページリロードなし）で行われる。
 */
(function () {
  "use strict";

  window.GPMock = window.GPMock || {};

  var screens = {};
  var DEFAULT_ROUTE = "learning-top";

  function registerScreen(routeName, def) {
    // def: { title, menuKey, breadcrumb: [{title, route}], render(container) }
    screens[routeName] = def;
  }

  function getRouteFromHash() {
    var hash = window.location.hash || "";
    var match = hash.match(/^#\/([a-z0-9-]+)/i);
    return match ? match[1] : DEFAULT_ROUTE;
  }

  function navigate() {
    var route = getRouteFromHash();
    var def = screens[route];
    if (!def) {
      route = DEFAULT_ROUTE;
      def = screens[DEFAULT_ROUTE];
    }
    if (!def) {
      return;
    }
    document.title = def.title ? def.title + " | GrowthPoint" : "GrowthPoint";
    window.GPMock.layout.setActiveMenu(def.menuKey);
    window.GPMock.layout.setBreadcrumb(def.breadcrumb || []);
    var container = window.GPMock.layout.getMainContentEl();
    container.innerHTML = "";
    def.render(container);
    container.scrollTop = 0;
    window.scrollTo(0, 0);
  }

  function init() {
    window.addEventListener("hashchange", navigate);
    if (!window.location.hash) {
      window.location.hash = "#/" + DEFAULT_ROUTE;
    } else {
      navigate();
    }
  }

  // 画面内リンクから呼ぶための共通ヘルパー
  function go(routeName) {
    window.location.hash = "#/" + routeName;
  }

  // 現在の画面を、同じルートのまま強制的に再描画する（story-layerが
  // sessionStorageの値を書き換えた直後に、内容へ確実に反映させるために使う）
  function reload() {
    navigate();
  }

  window.GPMock.registerScreen = registerScreen;
  window.GPMock.router = { init: init, go: go, reload: reload };
})();
