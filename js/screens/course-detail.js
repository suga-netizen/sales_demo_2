/*
 * 画面2: 学習中のコース詳細  URL(本番): /Company/Learner/Section/List
 * 本番ビュー: Areas/Company/Views/Learner/Section/List.cshtml
 *            Areas/Company/Views/Learner/_LearnerSectionCards.cshtml（受講状況カード）
 *
 * 注記: 本番の _LearnerSectionCards.cshtml では「研修」の受講状況カードは
 * 開始日時/終了日時（StartedAt/CompletedAt）を表示するが、このデモの
 * myCurrentCourseProgress（learner-data.js）は学習するTOP（learning-top.js）と
 * 同じデータ形（eventDate/venue/dueDate）を共有しているため、
 * learning-top.js の renderContentsCard と同じ「実施日・会場・期日」表示に揃えている。
 */
(function () {
  "use strict";

  var util = window.GPMock.util;
  var TODAY = "2026-07-10";

  function renderContentsCard(section) {
    var hasDueDate = !!section.dueDate;
    var isCompleted = section.progressStatus === "completed";
    var isTraining = section.sectionType === "研修";
    var isTest = section.sectionType === "テスト";
    var isOverdue = hasDueDate && !isCompleted && new Date(section.dueDate) < new Date(TODAY);
    var cardClass = "ui-lib-contents-card ui-lib-contents-card--layout-row-meta-action ui-lib-contents-card--density-md ui-lib-contents-card--meta-learning" + (isOverdue ? " ui-lib-contents-card--alert" : "");
    var tagClass = util.contentTypeTagClass(section.sectionType);

    var metaHtml = "";
    if (isTraining) {
      metaHtml =
        '<div class="ui-lib-contents-card__meta-col"><div class="ui-lib-contents-card__meta-label">実施日</div><div class="ui-lib-contents-card__meta-value">' + util.escapeHtml(section.eventDate || "-") + '</div></div>' +
        '<div class="ui-lib-contents-card__meta-col"><div class="ui-lib-contents-card__meta-label">会場</div><div class="ui-lib-contents-card__meta-value">' + util.escapeHtml(section.venue || "-") + '</div></div>' +
        '<div class="ui-lib-contents-card__meta-col"><div class="ui-lib-contents-card__meta-label">期日</div><div class="ui-lib-contents-card__meta-value ' + (isOverdue ? "ui-lib-contents-card__meta-value--alert" : "") + '">' + util.escapeHtml(section.dueDate || "-") + '</div></div>';
    } else if (isTest) {
      var scorePercent = section.totalScore != null ? Math.round((section.totalScore / (section.totalMaxScore || 100)) * 100) : 0;
      metaHtml =
        '<div class="ui-lib-contents-card__meta-col"><div class="ui-lib-contents-card__meta-label">得点</div><div class="ui-lib-contents-card__meta-value ui-lib-contents-card__meta-value--stack"><div class="ui-lib-contents-card__score"><div class="ui-lib-contents-card__score-bar"><div class="ui-lib-contents-card__score-bar-fill" style="--ui-lib-contents-card-score:' + scorePercent + '%"></div></div><div class="ui-lib-contents-card__score-text">' + (section.totalScore != null ? section.totalScore : "-") + ' 点/' + (section.totalMaxScore || 100) + ' 点</div></div></div></div>' +
        '<div class="ui-lib-contents-card__meta-col"><div class="ui-lib-contents-card__meta-label">期日</div><div class="ui-lib-contents-card__meta-value ' + (isOverdue ? "ui-lib-contents-card__meta-value--alert" : "") + '">' + util.escapeHtml(section.dueDate || "-") + '</div></div>' +
        '<div class="ui-lib-contents-card__meta-col ui-lib-contents-card__meta-col--empty" aria-hidden="true"></div>';
    } else {
      metaHtml =
        '<div class="ui-lib-contents-card__meta-col ui-lib-contents-card__meta-col--empty" aria-hidden="true"></div>' +
        '<div class="ui-lib-contents-card__meta-col"><div class="ui-lib-contents-card__meta-label">期日</div><div class="ui-lib-contents-card__meta-value ' + (isOverdue ? "ui-lib-contents-card__meta-value--alert" : "") + '">' + util.escapeHtml(section.dueDate || "-") + '</div></div>' +
        '<div class="ui-lib-contents-card__meta-col ui-lib-contents-card__meta-col--empty" aria-hidden="true"></div>';
    }

    var statusHtml = isCompleted
      ? '<span class="ui-lib-tag ui-lib-tag--status ui-lib-tag--success"><span class="ui-lib-tag__icon"><span class="ui-lib-icon ui-lib-icon--check" aria-hidden="true"></span></span><span class="ui-lib-tag__label">終了</span></span>'
      : (section.progressStatus === "inProgress" ? "受講中" : "開始前");

    var actionHtml;
    if (isCompleted) {
      actionHtml = '<button type="button" class="ui-lib-button ui-lib-button--secondary ui-lib-button--sm" data-demo-id="course-detail-section-action-' + section.userSectionProgressId + '">詳細</button>';
    } else if (section.isStartable) {
      var label = isTraining ? "詳細" : "受講";
      actionHtml = '<button type="button" class="ui-lib-button ui-lib-button--primary ui-lib-button--sm" data-demo-id="course-detail-section-action-' + section.userSectionProgressId + '">' + label + '</button>';
    } else {
      actionHtml = '<button type="button" class="ui-lib-button ui-lib-button--primary ui-lib-button--sm" data-ui-tooltip="前のコンテンツが未完了のため開始できません。" disabled>受講</button>';
    }

    return (
      '<div class="' + cardClass + '" data-demo-id="course-detail-section-card-' + section.userSectionProgressId + '">' +
      '<div class="ui-lib-contents-card__left"><span class="ui-lib-tag ui-lib-tag--contents ' + tagClass + '">' + util.escapeHtml(section.sectionType) + '</span></div>' +
      '<div class="ui-lib-contents-card__main"><p class="ui-lib-contents-card__title">' + util.escapeHtml(section.sectionName) + '</p><p class="ui-lib-contents-card__sub">コンテンツコード：' + util.escapeHtml(section.sectionCode) + '</p></div>' +
      '<div class="ui-lib-contents-card__meta ui-lib-contents-card__meta--cols">' + metaHtml + '<div class="ui-lib-contents-card__meta-col"><div class="ui-lib-contents-card__meta-label">受講状況</div><div class="ui-lib-contents-card__meta-value">' + statusHtml + '</div></div></div>' +
      '<div class="ui-lib-contents-card__actions">' + actionHtml + '</div>' +
      '</div>'
    );
  }

  function render(container) {
    var progress = window.DEMO_DATA.myCurrentCourseProgress;
    var sections = util.computeStartable(progress.sections);
    var sectionsHtml = sections.map(renderContentsCard).join("");

    var completedTests = sections.filter(function (s) { return s.sectionType === "テスト" && s.progressStatus === "completed"; });
    var totalScore = completedTests.reduce(function (sum, s) { return sum + (s.totalScore || 0); }, 0);
    var scoreSummaryHtml = completedTests.length
      ? '<div class="ui-lib-course-score-summary"><span class="ui-lib-course-score-summary__label">テストの合計点数</span><span class="ui-lib-course-score-summary__value">' + totalScore + '点/' + (completedTests.length * 100) + '点</span></div>'
      : "";

    var keywordTagsHtml = (progress.keywordTags || []).map(function (k) {
      return '<span class="ui-lib-tag ui-lib-tag--keyword ui-lib-tag--keyword-active" data-ui-tooltip="' + util.escapeHtml(k.explanation || "") + '" data-ui-tooltip-type="white">' + util.escapeHtml(k.keyword) + '</span>';
    }).join("");

    var html =
      '<h1 class="ui-lib-headline ui-lib-headline--1">コース詳細</h1>' +
      '<div class="ui-lib-stack ui-lib-stack--md">' +

      '<div class="ui-lib-course-detail" data-demo-id="course-detail-header">' +
      '<div class="ui-lib-course-detail__thumbnail"><img src="' + util.coursePlaceholderImage("Course") + '" alt="コースサムネイル"></div>' +
      '<div class="ui-lib-course-detail__body">' +
      '<div class="ui-lib-course-detail__title">' + util.escapeHtml(progress.courseName) + '</div>' +
      '<div class="ui-lib-course-detail__code">コースコード：' + util.escapeHtml(progress.courseCode) + '</div>' +
      (progress.categoryNames && progress.categoryNames.length ? '<span class="ui-lib-course-detail__category">' + progress.categoryNames.join(" / ") + '</span>' : "") +
      (progress.courseDescription ? '<div class="ui-lib-course-detail__description">' + util.escapeHtml(progress.courseDescription) + '</div>' : "") +
      (keywordTagsHtml ? '<div class="ui-lib-course-detail__tags">' + keywordTagsHtml + '</div>' : "") +
      '</div>' +
      '</div>' +

      '<h2 class="ui-lib-headline ui-lib-headline--3 ui-lib-headline-strong">コースに含まれるコンテンツ</h2>' +
      '<div class="ui-lib-stack ui-lib-stack--md" data-demo-id="course-detail-contents">' +
      '<div class="ui-lib-stack ui-lib-stack--md">' + sectionsHtml + '</div>' +
      scoreSummaryHtml +
      '</div>' +

      '<div class="ui-lib-group ui-lib-group--horizontal ui-lib-group--align-center">' +
      '<button type="button" class="ui-lib-button ui-lib-button--text ui-lib-button--lg" data-nav-route="learning-top" data-demo-id="course-detail-back-button"><span class="ui-lib-button__label">戻る</span></button>' +
      '</div>' +

      '</div>';

    container.innerHTML = html;

    container.querySelectorAll("[data-nav-route]").forEach(function (el) {
      el.addEventListener("click", function () {
        window.GPMock.router.go(el.getAttribute("data-nav-route"));
      });
    });
    // セクション単体の受講/詳細画面はこのデモには含まれないため、クリックしても何も起きない
  }

  window.GPMock.registerScreen("course-detail", {
    title: "受講コース詳細",
    menuKey: "learning",
    breadcrumb: [
      { title: "あなたの学習履歴", route: "learning-history" },
      { title: "受講コース詳細" }
    ],
    render: render
  });
})();
