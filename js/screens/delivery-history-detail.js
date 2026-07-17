/*
 * 画面9b: 配信グループ詳細  URL(本番): /Company/DeliveryHistory/Detail
 * 本番ビュー: Areas/Company/Views/DeliveryHistory/Detail.cshtml
 * 配信グループ（デモでは配信済みの9001のみ対応）のコース・コンテンツ一覧を表示する。
 */
(function () {
  "use strict";

  var util = window.GPMock.util;
  var DEFAULT_GROUP_ID = 9001;

  function formatPublishDateTime(dateStr) {
    if (!dateStr) return "-";
    var d = new Date(dateStr + "T00:00:00");
    return d.getFullYear() + "/" + String(d.getMonth() + 1).padStart(2, "0") + "/" + String(d.getDate()).padStart(2, "0") + " 09:00";
  }

  function renderSectionCard(sectionId, meta, summary) {
    var tagClass = util.contentTypeTagClass(meta.type);
    return (
      '<div class="ui-lib-contents-card ui-lib-contents-card--layout-row-meta-action ui-lib-contents-card--density-md ui-lib-contents-card--meta-learning" data-demo-id="delivery-history-detail-section-card" data-section-id="' + sectionId + '">' +
      '<div class="ui-lib-contents-card__left"><span class="ui-lib-tag ui-lib-tag--contents ' + tagClass + '">' + util.escapeHtml(meta.type) + '</span></div>' +
      '<div class="ui-lib-contents-card__main"><p class="ui-lib-contents-card__title">' + util.escapeHtml(meta.name) + '</p><p class="ui-lib-contents-card__sub">コンテンツコード：' + util.escapeHtml(meta.code) + '</p></div>' +
      '<div class="ui-lib-contents-card__meta ui-lib-contents-card__meta--cols">' +
      '<div class="ui-lib-contents-card__meta-col"><div class="ui-lib-contents-card__meta-label">期日</div><div class="ui-lib-contents-card__meta-value">' + util.escapeHtml(meta.dueDate || "-") + '</div></div>' +
      '<div class="ui-lib-contents-card__meta-col"><div class="ui-lib-contents-card__meta-label">受講状況</div><div class="ui-lib-contents-card__meta-value">終了 ' + summary.completedCount + '/' + summary.totalCount + '名（' + summary.completedRate + '%）</div></div>' +
      '<div class="ui-lib-contents-card__meta-col"><div class="ui-lib-contents-card__meta-label">対象人数</div><div class="ui-lib-contents-card__meta-value">' + summary.totalCount + '名</div></div>' +
      '</div>' +
      '<div class="ui-lib-contents-card__actions"><button type="button" class="ui-lib-button ui-lib-button--secondary ui-lib-button--sm" data-demo-id="delivery-history-detail-section-action" data-section-id="' + sectionId + '"><span class="ui-lib-button__icon ui-lib-icon ui-lib-icon--arrow-forward" aria-hidden="true"></span><span class="ui-lib-button__label">詳細</span></button></div>' +
      '</div>'
    );
  }

  function render(container) {
    var data = window.DEMO_DATA;
    var groupId = Number(sessionStorage.getItem("gpmock_delivery_group_id")) || DEFAULT_GROUP_ID;
    var group = data.findDeliveryGroup(groupId) || data.findDeliveryGroup(DEFAULT_GROUP_ID);
    groupId = group.id;
    var course = data.findCourse(group.courseId);
    var progressSummary = data.getDeliveryGroupProgressSummary(groupId);
    var ownerName = data.deliveryGroupOwners[groupId] || "-";

    var sectionsHtml = (course.sections || []).map(function (section) {
      var meta = data.deliveryGroupSectionMeta[section.id] || { type: section.type, name: section.name, code: section.code, dueDate: null };
      var summary = data.getContentStatusSummary(groupId, section.id);
      return renderSectionCard(section.id, meta, summary);
    }).join("");

    var html =
      '<h1 class="ui-lib-headline ui-lib-headline--1">配信グループ詳細</h1>' +
      '<div class="ui-lib-stack ui-lib-stack--lg">' +

      '<section class="ui-lib-seminar-detail">' +
      '<div class="ui-lib-seminar-detail__header">' +
      '<h2 class="ui-lib-seminar-detail__title">' + util.escapeHtml(group.name) + '</h2>' +
      (group.description ? '<p class="ui-lib-seminar-detail__description">' + util.escapeHtml(group.description) + '</p>' : "") +
      '</div>' +
      '<div class="ui-lib-seminar-detail__meta">' +
      '<div class="ui-lib-seminar-detail__meta-item"><div class="ui-lib-seminar-detail__meta-label">配信日時</div><div class="ui-lib-seminar-detail__meta-value">' + formatPublishDateTime(group.publishDate) + '</div></div>' +
      '<div class="ui-lib-seminar-detail__meta-item"><div class="ui-lib-seminar-detail__meta-label">配信人数</div><div class="ui-lib-seminar-detail__meta-value">' + group.targetUserIds.length + '名</div></div>' +
      '<div class="ui-lib-seminar-detail__meta-item"><div class="ui-lib-seminar-detail__meta-label">配信者</div><div class="ui-lib-seminar-detail__meta-value">' + util.escapeHtml(ownerName) + '</div></div>' +
      '<div class="ui-lib-seminar-detail__meta-item"><div class="ui-lib-seminar-detail__meta-label">進捗率</div><div class="ui-lib-seminar-detail__meta-value">' + progressSummary.progressRate + '%</div></div>' +
      '</div>' +
      '<div class="ui-lib-group ui-lib-group--horizontal">' +
      '<button class="ui-lib-button ui-lib-button--secondary ui-lib-button--sm" type="button" data-demo-id="delivery-history-detail-edit-basic">基本情報を変更</button>' +
      '<button class="ui-lib-button ui-lib-button--secondary ui-lib-button--sm" type="button" data-demo-id="delivery-history-detail-edit-member">配信対象者を変更</button>' +
      '</div>' +
      '</section>' +

      '<section class="ui-lib-stack ui-lib-stack--md">' +
      '<h2 class="ui-lib-headline ui-lib-headline--2">配信グループに含まれるコース</h2>' +
      '<div class="ui-lib-panel ui-lib-panel--wide-gap">' +
      '<div class="ui-lib-stack ui-lib-stack--lg">' +
      '<details class="ui-lib-course-card-accordion" open>' +
      '<summary class="ui-lib-course-card-accordion__summary">' +
      '<div class="ui-lib-course-card-accordion__thumbnail"><img src="' + util.coursePlaceholderImage("Course") + '" alt="コースサムネイル"></div>' +
      '<div class="ui-lib-course-card-accordion__main">' +
      '<p class="ui-lib-course-card-accordion__title">' + util.escapeHtml(course.name) + '</p>' +
      '<p class="ui-lib-course-card-accordion__code">コースコード：' + util.escapeHtml(course.code) + '</p>' +
      '<span class="ui-lib-course-card-accordion__category">' + course.categoryIds.map(function (id) {
        var cat = data.categories.filter(function (c) { return c.id === id; })[0];
        return cat ? util.escapeHtml(cat.name) : "";
      }).join(" / ") + '</span>' +
      '<div class="ui-lib-course-card-accordion__toggle"><span class="ui-lib-icon ui-lib-icon--keyboard-arrow-down ui-lib-course-card-accordion__toggle-icon" aria-hidden="true"></span><span class="ui-lib-course-card-accordion__toggle-label ui-lib-course-card-accordion__toggle-label--closed">コース内容を表示</span><span class="ui-lib-course-card-accordion__toggle-label ui-lib-course-card-accordion__toggle-label--open">コース内容を隠す</span></div>' +
      '</div>' +
      '</summary>' +
      '<div class="ui-lib-course-card-accordion__body">' +
      '<p class="ui-lib-course-card-accordion__description">' + util.escapeHtml(course.description) + '</p>' +
      '<div class="ui-lib-course-card-accordion__contents">' + sectionsHtml + '</div>' +
      '</div>' +
      '</details>' +
      '</div>' +
      '</div>' +
      '</section>' +

      '<div class="ui-lib-group ui-lib-group--horizontal">' +
      '<button class="ui-lib-button ui-lib-button--text ui-lib-button--lg" type="button" data-nav-route="delivery-history-top">戻る</button>' +
      '</div>' +
      '</div>';

    container.innerHTML = html;

    function goToContentStatus(sectionId) {
      sessionStorage.setItem("gpmock_content_status_section_id", String(sectionId));
      sessionStorage.setItem("gpmock_delivery_group_id", String(groupId));
      window.GPMock.router.go("content-status-detail");
    }

    container.querySelectorAll('[data-demo-id="delivery-history-detail-section-card"]').forEach(function (card) {
      card.addEventListener("click", function (e) {
        if (e.target.closest('[data-demo-id="delivery-history-detail-section-action"]')) return;
        goToContentStatus(card.getAttribute("data-section-id"));
      });
    });
    container.querySelectorAll('[data-demo-id="delivery-history-detail-section-action"]').forEach(function (btn) {
      btn.addEventListener("click", function (e) {
        e.stopPropagation();
        goToContentStatus(btn.getAttribute("data-section-id"));
      });
    });

    container.querySelector('[data-demo-id="delivery-history-detail-edit-member"]').addEventListener("click", function () {
      window.GPMock.router.go("member-setting");
    });
    container.querySelector('[data-demo-id="delivery-history-detail-edit-basic"]').addEventListener("click", function () {
      window.GPMock.router.go("studyplan-step1");
    });

    container.querySelectorAll("[data-nav-route]").forEach(function (el) {
      el.addEventListener("click", function () {
        window.GPMock.router.go(el.getAttribute("data-nav-route"));
      });
    });
  }

  window.GPMock.registerScreen("delivery-history-detail", {
    title: "配信グループ詳細",
    menuKey: "delivery-history",
    breadcrumb: [
      { title: "配信を管理する", route: "delivery-history-top" },
      { title: "配信グループ詳細" }
    ],
    render: render
  });
})();
