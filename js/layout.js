/*
 * GrowthPoint デモモック - レイアウトシェル（サイドナビ・ヘッダー・パンくず）
 * 本番の Views/Shared/V2/_LoggedInLayout.v2.cshtml を写経。
 * 素のグローバルスクリプト（ES Modulesではない）。file://で開いても動くようにするため。
 */
(function () {
  "use strict";

  window.GPMock = window.GPMock || {};

  // サイドメニュー定義（design-system.md §4-1 準拠）
  // route: このメニューをクリックしたときの遷移先スクリーン
  // menuKey: 現在の画面がどのメニューに属するか（アクティブ判定用）
  var MENU_ITEMS = [
    { menuKey: "learning", icon: "school", label: "学習する", route: "learning-top" },
    { menuKey: "delivery", icon: "edit-document", label: "教育計画を立てる", route: "delivery-list" },
    { menuKey: "delivery-history", icon: "book-2", label: "配信を管理する", route: "delivery-history-top" },
    { menuKey: "org-history", icon: "group", label: "組織の学習履歴", route: "org-learning-history" },
    { menuKey: "master-user", icon: "person", label: "ユーザー管理", route: "user-list" },
    { menuKey: "master-dept", icon: "data-table", label: "部門管理", route: null },
    { menuKey: "message", icon: "message", label: "メッセージ", route: null },
    { menuKey: "settings", icon: "settings", label: "アカウント設定", route: null }
  ];

  function iconSpan(iconName) {
    return '<span class="ui-lib-side-nav__icon ui-lib-icon ui-lib-icon--' + iconName + '" aria-hidden="true"></span>';
  }

  function renderShell(rootEl) {
    var html = "";
    html += '<div class="ui-lib-layout-shell">';
    html += '  <div class="ui-lib-layout-shell__frame">';
    html += '    <aside class="ui-lib-layout-shell__side-nav">';
    html += '      <nav class="ui-lib-side-nav">';
    html += '        <a class="ui-lib-side-nav__brand" href="#/learning-top" aria-label="Growth Point TOPへ移動">';
    html += '          <img src="assets/icons/Logo.svg" alt="Growth Point" class="ui-lib-side-nav__brand-logo">';
    html += '        </a>';
    html += '        <ul class="ui-lib-side-nav__list" id="gp-side-nav-list">';
    MENU_ITEMS.forEach(function (item) {
      html += '          <li class="ui-lib-side-nav__item" data-menu-key="' + item.menuKey + '">';
      if (item.route) {
        html += '            <button class="ui-lib-side-nav__button" type="button" data-nav-route="' + item.route + '" data-demo-id="side-nav-' + item.menuKey + '">';
      } else {
        html += '            <button class="ui-lib-side-nav__button" type="button" data-nav-noop="1" data-demo-id="side-nav-' + item.menuKey + '">';
      }
      html += iconSpan(item.icon);
      html += '            <span class="ui-lib-side-nav__label">' + item.label + '</span>';
      html += '            </button>';
      html += '          </li>';
    });
    html += '        </ul>';
    html += '      </nav>';
    html += '    </aside>';
    html += '    <div class="ui-lib-layout-shell__header">';
    html += '      <header class="ui-lib-header">';
    html += '        <div class="ui-lib-header__breadcrumb-wrapper">';
    html += '          <nav class="ui-lib-header__breadcrumb" id="gp-breadcrumb" aria-label="パンくずリスト"></nav>';
    html += '        </div>';
    html += '        <div class="ui-lib-header__actions">';
    html += '          <div class="ui-lib-header-profile" id="gp-header-profile" data-demo-id="header-profile">';
    html += '            <button class="ui-lib-header-profile__trigger" type="button" id="gp-profile-trigger">';
    html += '              <span class="ui-lib-header-profile__avatar">田</span>';
    html += '              <span class="ui-lib-icon ui-lib-icon--keyboard-arrow-down" aria-hidden="true"></span>';
    html += '            </button>';
    html += '            <div class="ui-lib-header-profile__dropdown" id="gp-profile-dropdown">';
    html += '              <div class="ui-lib-header-profile__name">田中 美咲</div>';
    html += '              <div class="ui-lib-header-profile__email">misaki.tanaka@example-corp.co.jp</div>';
    html += '              <button class="ui-lib-header-profile__item" type="button">アカウント設定</button>';
    html += '              <button class="ui-lib-header-profile__item ui-lib-header-profile__item--danger" type="button">ログアウト</button>';
    html += '            </div>';
    html += '          </div>';
    html += '        </div>';
    html += '      </header>';
    html += '    </div>';
    html += '    <main class="ui-lib-layout-shell__content" id="gp-main-content" aria-label="メインコンテンツ"></main>';
    html += '  </div>';
    html += '</div>';
    rootEl.innerHTML = html;

    // ナビゲーションのクリックハンドラ
    rootEl.querySelectorAll("[data-nav-route]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        window.location.hash = "#/" + btn.getAttribute("data-nav-route");
      });
    });
    // 未実装メニュー（メッセージ・アカウント設定・部門管理）はクリックしても何も起きない
    rootEl.querySelectorAll("[data-nav-noop]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        /* このデモには含まれない画面のため何もしない */
      });
    });

    // プロフィールドロップダウン開閉
    var trigger = document.getElementById("gp-profile-trigger");
    var dropdown = document.getElementById("gp-profile-dropdown");
    trigger.addEventListener("click", function (e) {
      e.stopPropagation();
      dropdown.classList.toggle("is-open");
    });
    document.addEventListener("click", function () {
      dropdown.classList.remove("is-open");
    });
  }

  function setActiveMenu(menuKey) {
    document.querySelectorAll("#gp-side-nav-list .ui-lib-side-nav__item").forEach(function (li) {
      if (li.getAttribute("data-menu-key") === menuKey) {
        li.classList.add("ui-lib-side-nav__item--active-primary");
      } else {
        li.classList.remove("ui-lib-side-nav__item--active-primary");
      }
    });
  }

  function setBreadcrumb(items) {
    // items: [{title, route}]  route が無い/最後の項目はリンクなし（現在地）
    var all = [{ title: "TOP", route: "learning-top" }].concat(items || []);
    var html = "";
    all.forEach(function (item, index) {
      var isLast = index === all.length - 1;
      if (index > 0) {
        html += '<span class="ui-lib-header__breadcrumb-separator">›</span>';
      }
      if (index === 0) {
        html += '<a class="ui-lib-header__breadcrumb-root" data-nav-route="' + item.route + '">' + item.title + "</a>";
      } else if (isLast || !item.route) {
        html += '<span class="ui-lib-header__breadcrumb-current">' + item.title + "</span>";
      } else {
        html += '<a class="ui-lib-header__breadcrumb-link" data-nav-route="' + item.route + '">' + item.title + "</a>";
      }
    });
    var el = document.getElementById("gp-breadcrumb");
    el.innerHTML = html;
    el.querySelectorAll("[data-nav-route]").forEach(function (a) {
      a.addEventListener("click", function () {
        window.location.hash = "#/" + a.getAttribute("data-nav-route");
      });
    });
  }

  function getMainContentEl() {
    return document.getElementById("gp-main-content");
  }

  window.GPMock.layout = {
    renderShell: renderShell,
    setActiveMenu: setActiveMenu,
    setBreadcrumb: setBreadcrumb,
    getMainContentEl: getMainContentEl
  };
})();
