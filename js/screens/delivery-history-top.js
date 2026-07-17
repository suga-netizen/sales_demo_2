/*
 * 画面9a: 配信を管理する（TOP）  URL(本番): /Company/DeliveryHistory/Top
 * 本番ビュー: Areas/Company/Views/DeliveryHistory/Top.cshtml
 * 「1ヶ月以内の研修予定」＋「配信グループ一覧」（進捗率・期限超過フィルタ）。ドーナツグラフはこの画面には無い。
 */
(function () {
  "use strict";

  var util = window.GPMock.util;
  var WEEKDAYS = ["日", "月", "火", "水", "木", "金", "土"];

  function formatDateWithWeekday(dateStr) {
    if (!dateStr) return "-";
    var d = new Date(dateStr + "T00:00:00");
    return d.getFullYear() + "年" + (d.getMonth() + 1) + "月" + d.getDate() + "日(" + WEEKDAYS[d.getDay()] + ")";
  }

  function formatPublishDateTime(dateStr) {
    if (!dateStr) return "-";
    var d = new Date(dateStr + "T00:00:00");
    return d.getFullYear() + "/" + String(d.getMonth() + 1).padStart(2, "0") + "/" + String(d.getDate()).padStart(2, "0");
  }

  function render(container) {
    var data = window.DEMO_DATA;
    var sectionMeta = data.deliveryGroupSectionMeta[1003]; // 集合研修：インシデント対応ワークショップ
    var ownerName = data.deliveryGroupOwners[9001];

    var groupRows = data.deliveryGroups.map(function (g) {
      var isManaged = g.status === "delivered";
      var summary = isManaged ? data.getDeliveryGroupProgressSummary(g.id) : null;
      var isOverdue = isManaged && data.getDelayedMembers(g.id).length > 0;
      return {
        id: g.id,
        name: g.name,
        publishDate: g.publishDate,
        targetCount: g.targetUserIds.length,
        ownerName: data.deliveryGroupOwners[g.id] || "-",
        progressRate: summary ? summary.progressRate : null,
        isOverdue: isOverdue,
        clickable: isManaged
      };
    });

    var ownerOptionsHtml = Object.keys(data.deliveryGroupOwners).reduce(function (names, id) {
      var name = data.deliveryGroupOwners[id];
      if (names.indexOf(name) === -1) names.push(name);
      return names;
    }, []).map(function (name) {
      return '<option value="' + util.escapeHtml(name) + '">' + util.escapeHtml(name) + '</option>';
    }).join("");

    var html =
      '<h1 class="ui-lib-headline ui-lib-headline--1">配信を管理する</h1>' +
      '<div class="ui-lib-stack ui-lib-stack--lg">' +

      '<div class="ui-lib-panel ui-lib-panel--wide-gap" data-demo-id="delivery-history-top-seminar-schedule">' +
      '<div class="ui-lib-seminar-schedule__header">' +
      '<span class="ui-lib-icon ui-lib-icon--primary ui-lib-icon--calendar-month" aria-hidden="true"></span>' +
      '<h2 class="ui-lib-seminar-schedule__title">1ヶ月以内の研修予定</h2>' +
      '</div>' +
      '<div class="ui-lib-seminar-schedule__filters">' +
      '<div class="ui-lib-seminar-schedule__filter-item">' +
      '<span class="ui-lib-seminar-schedule__filter-label">配信者</span>' +
      '<div class="ui-lib-seminar-schedule__filter-control"><div class="ui-lib-select-group"><div class="ui-lib-select">' +
      '<select class="ui-lib-select__control" data-demo-id="delivery-history-top-owner-filter">' +
      '<option value="" selected>すべて</option>' + ownerOptionsHtml +
      '</select>' +
      '</div></div></div>' +
      '</div>' +
      '</div>' +
      '<div class="ui-lib-seminar-schedule__list ui-lib-seminar-schedule__list--white" data-demo-id="delivery-history-top-seminar-list"></div>' +
      '</div>' +

      '<section class="ui-lib-stack ui-lib-stack--md">' +
      '<h2 class="ui-lib-headline ui-lib-headline--2">配信グループ</h2>' +

      '<div class="ui-lib-panel ui-lib-panel--wide-gap">' +
      '<div class="ui-lib-toolbar"><div class="ui-lib-toolbar__filters">' +
      '<div class="ui-lib-toolbar__item ui-lib-toolbar__item--field ui-lib-toolbar__item--horizontal">' +
      '<label class="ui-lib-toolbar__label">配信日</label>' +
      '<div class="ui-lib-toolbar__control"><div class="ui-lib-date-range">' +
      '<div class="ui-lib-date-input ui-lib-date-input--empty"><input type="text" class="ui-lib-date-input__control" placeholder="2026/01/01" data-demo-id="delivery-history-top-date-from"></div>' +
      '<span class="ui-lib-date-range__separator">～</span>' +
      '<div class="ui-lib-date-input ui-lib-date-input--empty"><input type="text" class="ui-lib-date-input__control" placeholder="2026/12/31" data-demo-id="delivery-history-top-date-to"></div>' +
      '</div></div>' +
      '</div>' +
      '<div class="ui-lib-toolbar__item ui-lib-toolbar__item--field ui-lib-toolbar__item--horizontal">' +
      '<label class="ui-lib-toolbar__label">配信グループ名</label>' +
      '<div class="ui-lib-toolbar__control"><div class="ui-input"><input type="text" class="ui-input__control" placeholder="配信グループ名を入力" data-demo-id="delivery-history-top-name-filter"></div></div>' +
      '</div>' +
      '<div class="ui-lib-toolbar__item ui-lib-toolbar__item--field ui-lib-toolbar__item--horizontal">' +
      '<label class="ui-lib-toolbar__label">配信者</label>' +
      '<div class="ui-lib-toolbar__control"><div class="ui-lib-select-group"><div class="ui-lib-select">' +
      '<select class="ui-lib-select__control" data-demo-id="delivery-history-top-group-owner-filter">' +
      '<option value="" selected>すべて</option>' + ownerOptionsHtml +
      '</select>' +
      '</div></div></div>' +
      '</div>' +
      '<div class="ui-lib-toolbar__item ui-lib-toolbar__item--inline">' +
      '<label class="ui-lib-checkbox"><input type="checkbox" class="ui-lib-checkbox__input" checked data-demo-id="delivery-history-top-hide-completed"><span class="ui-lib-checkbox__box"></span><span class="ui-lib-checkbox__label">進捗率100%のグループを非表示にする</span></label>' +
      '<label class="ui-lib-checkbox"><input type="checkbox" class="ui-lib-checkbox__input" data-demo-id="delivery-history-top-only-overdue"><span class="ui-lib-checkbox__box"></span><span class="ui-lib-checkbox__label">期限超過したグループのみを表示する</span></label>' +
      '</div>' +
      '</div></div>' +
      '</div>' +

      '<div class="ui-lib-stack ui-lib-stack--md">' +
      '<p class="ui-lib-headline ui-lib-headline--3" data-demo-id="delivery-history-top-group-count"></p>' +
      '<div class="ui-lib-panel ui-lib-panel--wide-gap">' +
      '<div class="ui-lib-table-wrapper">' +
      '<table class="ui-lib-table">' +
      '<thead><tr class="ui-lib-table__head-row">' +
      '<th class="ui-lib-table__head-cell">配信日時</th>' +
      '<th class="ui-lib-table__head-cell ui-lib-table__head-cell--left">配信グループ名</th>' +
      '<th class="ui-lib-table__head-cell">配信人数</th>' +
      '<th class="ui-lib-table__head-cell">配信者</th>' +
      '<th class="ui-lib-table__head-cell">進捗率</th>' +
      '</tr></thead>' +
      '<tbody data-demo-id="delivery-history-top-group-body"></tbody>' +
      '</table>' +
      '</div>' +
      '</div>' +
      '</div>' +
      '</section>' +
      '</div>';

    container.innerHTML = html;

    var seminarListEl = container.querySelector('[data-demo-id="delivery-history-top-seminar-list"]');
    var groupBodyEl = container.querySelector('[data-demo-id="delivery-history-top-group-body"]');
    var groupCountEl = container.querySelector('[data-demo-id="delivery-history-top-group-count"]');

    function renderSeminarList() {
      var ownerFilter = container.querySelector('[data-demo-id="delivery-history-top-owner-filter"]').value;
      if (ownerFilter && ownerFilter !== ownerName) {
        seminarListEl.innerHTML = '<div class="ui-lib-empty-state ui-lib-empty-state--center ui-lib-empty-state--center-no-height"><div class="ui-lib-empty-state__title">該当する研修予定はありません。</div></div>';
        return;
      }
      seminarListEl.innerHTML =
        '<div class="ui-lib-seminar-schedule__group">' +
        '<div class="ui-lib-seminar-schedule__group-title">' + formatDateWithWeekday(sectionMeta.eventDate) + '</div>' +
        '<div class="ui-lib-seminar-schedule__items">' +
        '<div class="ui-lib-contents-card ui-lib-contents-card--layout-row-meta-action ui-lib-contents-card--density-md ui-lib-contents-card--meta-learning" data-demo-id="delivery-history-top-seminar-item">' +
        '<div class="ui-lib-contents-card__left"><span class="ui-lib-tag ui-lib-tag--contents ' + util.contentTypeTagClass(sectionMeta.type) + '">' + util.escapeHtml(sectionMeta.type) + '</span></div>' +
        '<div class="ui-lib-contents-card__main"><p class="ui-lib-contents-card__title">' + util.escapeHtml(sectionMeta.name) + '</p><p class="ui-lib-contents-card__sub">配信グループ：情報セキュリティ基礎研修2026【全社】</p></div>' +
        '<div class="ui-lib-contents-card__meta ui-lib-contents-card__meta--cols">' +
        '<div class="ui-lib-contents-card__meta-col"><div class="ui-lib-contents-card__meta-label">時間</div><div class="ui-lib-contents-card__meta-value">' + sectionMeta.eventStartTime + '～' + sectionMeta.eventEndTime + '</div></div>' +
        '<div class="ui-lib-contents-card__meta-col"><div class="ui-lib-contents-card__meta-label">会場</div><div class="ui-lib-contents-card__meta-value">' + util.escapeHtml(sectionMeta.venue) + '</div></div>' +
        '<div class="ui-lib-contents-card__meta-col"><div class="ui-lib-contents-card__meta-label">配信者</div><div class="ui-lib-contents-card__meta-value">' + util.escapeHtml(ownerName) + '</div></div>' +
        '</div>' +
        '<div class="ui-lib-contents-card__actions"><button type="button" class="ui-lib-button ui-lib-button--secondary ui-lib-button--sm" data-demo-id="delivery-history-top-seminar-link">詳細</button></div>' +
        '</div>' +
        '</div>' +
        '</div>';

      container.querySelector('[data-demo-id="delivery-history-top-seminar-link"]').addEventListener("click", function () {
        sessionStorage.setItem("gpmock_content_status_section_id", "1003");
        window.GPMock.router.go("content-status-detail");
      });
    }

    function renderGroupTable() {
      var dateFrom = container.querySelector('[data-demo-id="delivery-history-top-date-from"]').value.replace(/\//g, "-");
      var dateTo = container.querySelector('[data-demo-id="delivery-history-top-date-to"]').value.replace(/\//g, "-");
      var nameFilter = container.querySelector('[data-demo-id="delivery-history-top-name-filter"]').value;
      var ownerFilter = container.querySelector('[data-demo-id="delivery-history-top-group-owner-filter"]').value;
      var hideCompleted = container.querySelector('[data-demo-id="delivery-history-top-hide-completed"]').checked;
      var onlyOverdue = container.querySelector('[data-demo-id="delivery-history-top-only-overdue"]').checked;

      var filtered = groupRows.filter(function (row) {
        if (dateFrom && (!row.publishDate || row.publishDate < dateFrom)) return false;
        if (dateTo && (!row.publishDate || row.publishDate > dateTo)) return false;
        if (nameFilter && row.name.indexOf(nameFilter) === -1) return false;
        if (ownerFilter && row.ownerName !== ownerFilter) return false;
        if (hideCompleted && row.progressRate === 100) return false;
        if (onlyOverdue && !row.isOverdue) return false;
        return true;
      });

      groupCountEl.textContent = filtered.length + "件の配信グループが見つかりました";

      if (filtered.length === 0) {
        groupBodyEl.innerHTML = '<tr class="ui-lib-table__row"><td class="ui-lib-table__cell" colspan="5">該当する配信グループがありません。</td></tr>';
        return;
      }

      groupBodyEl.innerHTML = filtered.map(function (row) {
        var progressText = row.progressRate !== null ? row.progressRate + "%" : "-";
        return (
          '<tr class="ui-lib-table__row' + (row.clickable ? " ui-lib-table__row--clickable" : "") + '" data-demo-id="delivery-history-top-group-row" data-group-id="' + row.id + '" data-clickable="' + (row.clickable ? "1" : "0") + '">' +
          '<td class="ui-lib-table__cell">' + formatPublishDateTime(row.publishDate) + '</td>' +
          '<td class="ui-lib-table__cell ui-lib-table__cell--left">' + util.escapeHtml(row.name) + '</td>' +
          '<td class="ui-lib-table__cell">' + row.targetCount + '名</td>' +
          '<td class="ui-lib-table__cell">' + util.escapeHtml(row.ownerName) + '</td>' +
          '<td class="ui-lib-table__cell">' + progressText + '</td>' +
          '</tr>'
        );
      }).join("");

      groupBodyEl.querySelectorAll('[data-demo-id="delivery-history-top-group-row"]').forEach(function (row) {
        if (row.getAttribute("data-clickable") !== "1") return;
        row.addEventListener("click", function () {
          sessionStorage.setItem("gpmock_delivery_group_id", row.getAttribute("data-group-id"));
          window.GPMock.router.go("delivery-history-detail");
        });
      });
    }

    container.querySelector('[data-demo-id="delivery-history-top-owner-filter"]').addEventListener("change", renderSeminarList);
    ["delivery-history-top-date-from", "delivery-history-top-date-to", "delivery-history-top-name-filter", "delivery-history-top-group-owner-filter"].forEach(function (id) {
      container.querySelector('[data-demo-id="' + id + '"]').addEventListener("input", renderGroupTable);
      container.querySelector('[data-demo-id="' + id + '"]').addEventListener("change", renderGroupTable);
    });
    container.querySelector('[data-demo-id="delivery-history-top-hide-completed"]').addEventListener("change", renderGroupTable);
    container.querySelector('[data-demo-id="delivery-history-top-only-overdue"]').addEventListener("change", renderGroupTable);

    renderSeminarList();
    renderGroupTable();
  }

  window.GPMock.registerScreen("delivery-history-top", {
    title: "配信を管理する",
    menuKey: "delivery-history",
    breadcrumb: [
      { title: "配信を管理する" }
    ],
    render: render
  });
})();
