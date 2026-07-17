/*
 * 画面4: 教育計画を立てる（トップ）  URL(本番): /Company/Delivery/List
 * 本番ビュー: Areas/Company/Views/Delivery/List.cshtml
 */
(function () {
  "use strict";

  var util = window.GPMock.util;

  function renderActionCard(demoId, iconName, label, routeOrNull) {
    var attrs = routeOrNull ? ' data-nav-route="' + routeOrNull + '"' : "";
    return (
      '<button type="button" class="ui-lib-button-square" data-demo-id="' + demoId + '"' + attrs + '>' +
      '<span class="ui-lib-button-square__illust"><span class="ui-lib-icon ui-lib-icon--' + iconName + ' ui-lib-icon--primary" aria-hidden="true"></span></span>' +
      '<span class="ui-lib-button-square__label">' + label + '</span>' +
      '</button>'
    );
  }

  function renderRow(group) {
    var isDelivered = group.status === "delivered";
    var statusBadge = isDelivered
      ? '<span class="ui-lib-table__status ui-lib-table__status--success">配信済み</span>'
      : '<span class="ui-lib-table__status ui-lib-table__status--ghost">作成中</span>';
    var targetCount = group.targetUserIds && group.targetUserIds.length ? group.targetUserIds.length + "名" : "-";
    var publishDate = group.publishDate || "-";
    var targetSetting = isDelivered ? "設定済み" : "未設定";
    var nextRoute = isDelivered ? "delivery-history-top" : "studyplan-step1";

    return (
      '<tr class="ui-lib-table__row ui-lib-table__row--clickable" data-nav-route="' + nextRoute + '" data-demo-id="delivery-row-' + group.id + '">' +
      '<td class="ui-lib-table__cell ui-lib-table__cell--left ui-lib-table__cell--primary">' + util.escapeHtml(group.name) + '</td>' +
      '<td class="ui-lib-table__cell">' + targetCount + '</td>' +
      '<td class="ui-lib-table__cell">' + publishDate + '</td>' +
      '<td class="ui-lib-table__cell">' + statusBadge + '</td>' +
      '<td class="ui-lib-table__cell">' + targetSetting + '</td>' +
      '<td class="ui-lib-table__cell ui-lib-table__cell--actions"><span class="ui-lib-icon ui-lib-icon--keyboard-arrow-right" aria-hidden="true"></span></td>' +
      '</tr>'
    );
  }

  function render(container) {
    var groups = window.DEMO_DATA.deliveryGroups || [];
    var rowsHtml = groups.map(renderRow).join("");

    var html =
      '<h1 class="ui-lib-headline ui-lib-headline--1">教育計画を立てる</h1>' +
      '<div class="ui-lib-stack ui-lib-stack--lg">' +

      '<div class="ui-lib-card-grid" data-demo-id="delivery-list-actions">' +
      renderActionCard("delivery-list-action-market", "search", "マーケットから<br>コースを探す", null) +
      renderActionCard("delivery-list-action-create", "edit-document", "コースやコンテンツを<br>作る", null) +
      renderActionCard("delivery-list-action-plan", "data-table", "配信計画を<br>設定する", "studyplan-step1") +
      '</div>' +

      '<section class="ui-lib-stack ui-lib-stack--md" data-demo-id="delivery-list-table-section">' +
      '<h2 class="ui-lib-headline ui-lib-headline--2">配信計画一覧</h2>' +
      '<div class="ui-lib-panel">' +
      '<div class="ui-lib-table-wrapper">' +
      '<table class="ui-lib-table">' +
      '<thead><tr class="ui-lib-table__head-row">' +
      '<th class="ui-lib-table__head-cell ui-lib-table__head-cell--left"><span class="ui-lib-table__head-label">配信グループ名</span></th>' +
      '<th class="ui-lib-table__head-cell"><span class="ui-lib-table__head-label">配信対象人数</span></th>' +
      '<th class="ui-lib-table__head-cell"><span class="ui-lib-table__head-label">配信日時</span></th>' +
      '<th class="ui-lib-table__head-cell"><span class="ui-lib-table__head-label">配信計画</span></th>' +
      '<th class="ui-lib-table__head-cell"><span class="ui-lib-table__head-label">対象設定</span></th>' +
      '<th class="ui-lib-table__head-cell ui-lib-table__head-cell--actions"></th>' +
      '</tr></thead>' +
      '<tbody data-demo-id="delivery-list-tbody">' + rowsHtml + '</tbody>' +
      '</table>' +
      '</div>' +
      '</div>' +
      '</section>' +

      '</div>';

    container.innerHTML = html;

    container.querySelectorAll("[data-nav-route]").forEach(function (el) {
      el.addEventListener("click", function () {
        window.GPMock.router.go(el.getAttribute("data-nav-route"));
      });
    });
    // 「マーケットからコースを探す」「コースやコンテンツを作る」はこのデモに含まれない画面のため
    // data-nav-route を持たせず、クリックしても何も起きない。
  }

  window.GPMock.registerScreen("delivery-list", {
    title: "教育計画を立てる",
    menuKey: "delivery",
    breadcrumb: [{ title: "教育計画を立てる" }],
    render: render
  });
})();
