/*
 * 画面10: 組織の学習履歴  URL(本番): /Company/LearningHistory/Organization
 * 本番ビュー: Areas/Company/Views/LearningHistory/Organization.cshtml
 * 対象部門フィルタ（フラットselect＋配下部門も含める）＋ランキング＋カテゴリ別学習時間ドーナツ＋
 * 獲得学習ワード一覧＋ユーザーテーブル（19名）。
 */
(function () {
  "use strict";

  var util = window.GPMock.util;
  var DONUT_COLORS = [
    "var(--ui-lib-color-primary)",
    "var(--ui-lib-color-success)",
    "var(--ui-lib-color-orange)",
    "var(--ui-lib-color-date-sat)",
    "var(--ui-lib-color-yellow)"
  ];
  var KEYWORD_INITIAL_COUNT = 6;

  function formatEmployment(dateStr) {
    if (!dateStr) return "-";
    return dateStr.slice(0, 7).replace("-", "/");
  }

  function userCellHtml(userName) {
    return (
      '<div class="ui-lib-user-cell">' +
      '<div class="ui-lib-user-cell__avatar ui-lib-user-cell__avatar--initial"><span class="ui-lib-user-cell__initial">' + util.escapeHtml(util.avatarInitial(userName)) + '</span></div>' +
      '<div class="ui-lib-user-cell__body"><div class="ui-lib-user-cell__name">' + util.escapeHtml(userName) + '</div></div>' +
      '</div>'
    );
  }

  function render(container) {
    var data = window.DEMO_DATA;
    var state = { departmentId: "", includeChildDept: false, userNameFilter: "", keywordExpanded: false };

    var deptOptionsHtml = data.departments.map(function (d) {
      return '<option value="' + d.id + '">' + util.escapeHtml(d.name) + '</option>';
    }).join("");

    var html =
      '<h1 class="ui-lib-headline ui-lib-headline--1">組織の学習履歴</h1>' +
      '<div class="ui-lib-stack ui-lib-stack--lg">' +

      '<section class="ui-lib-panel ui-lib-panel--wide-gap">' +
      '<div class="ui-lib-toolbar"><div class="ui-lib-toolbar__filters">' +
      '<div class="ui-lib-toolbar__item ui-lib-toolbar__item--horizontal ui-lib-toolbar__item--select-fixed-lg">' +
      '<label class="ui-lib-toolbar__label">対象部門</label>' +
      '<div class="ui-lib-toolbar__control"><div class="ui-lib-org-learning-history-filter">' +
      '<div class="ui-lib-select-group"><div class="ui-lib-select">' +
      '<select class="ui-lib-select__control" data-demo-id="org-history-dept-filter">' +
      '<option value="" selected>すべて</option>' + deptOptionsHtml +
      '</select>' +
      '</div></div>' +
      '<label class="ui-lib-checkbox ui-lib-org-learning-history-filter__checkbox ui-lib-checkbox--disabled" data-demo-id="org-history-include-child-wrap">' +
      '<input type="checkbox" class="ui-lib-checkbox__input" data-demo-id="org-history-include-child" disabled>' +
      '<span class="ui-lib-checkbox__box"></span>' +
      '<span class="ui-lib-checkbox__label">配下部門も含める</span>' +
      '</label>' +
      '</div></div>' +
      '</div>' +
      '</div></div>' +
      '</section>' +

      '<div class="ui-lib-org-learning-summary" data-demo-id="org-history-summary">' +
      '<section class="ui-lib-org-learning-summary__card">' +
      '<div class="ui-lib-section-split__aside-title-row">' +
      '<span class="ui-lib-section-split__aside-icon ui-lib-icon--primary-frame ui-lib-icon--lg"><span class="ui-lib-icon ui-lib-icon--learning-highlight-group" aria-hidden="true"></span></span>' +
      '<h2 class="ui-lib-section-split__aside-title ui-lib-section-split__aside-title--primary">学習時間の長いユーザー</h2>' +
      '</div>' +
      '<div data-demo-id="org-history-ranking-wrap"></div>' +
      '</section>' +

      '<section class="ui-lib-org-learning-summary__card">' +
      '<div class="ui-lib-section-split__aside-title-row">' +
      '<span class="ui-lib-section-split__aside-icon ui-lib-icon--primary-frame ui-lib-icon--lg"><span class="ui-lib-icon ui-lib-icon--learning-highlight-time" aria-hidden="true"></span></span>' +
      '<h2 class="ui-lib-section-split__aside-title ui-lib-section-split__aside-title--primary">カテゴリ別 学習時間</h2>' +
      '<span class="ui-lib-org-learning-summary__title-sub" data-demo-id="org-history-total-hours"></span>' +
      '</div>' +
      '<div data-demo-id="org-history-category-wrap"></div>' +
      '</section>' +
      '</div>' +

      '<section class="ui-lib-panel ui-lib-panel--wide-gap">' +
      '<div class="ui-lib-section-split__aside-title-row">' +
      '<span class="ui-lib-section-split__aside-icon ui-lib-icon--success-frame ui-lib-icon--lg"><span class="ui-lib-icon ui-lib-icon--learning-highlight-keyword" aria-hidden="true"></span></span>' +
      '<h2 class="ui-lib-section-split__aside-title ui-lib-section-split__aside-title--success">獲得学習ワード 一覧</h2>' +
      '</div>' +
      '<div class="ui-lib-group ui-lib-group--horizontal ui-lib-group--gap-sm" data-demo-id="org-history-keyword-list"></div>' +
      '<div class="ui-lib-group ui-lib-group--horizontal ui-lib-group--center" data-demo-id="org-history-keyword-toggle-wrap">' +
      '<button class="ui-lib-button ui-lib-button--text-primary ui-lib-button--mini" type="button" data-demo-id="org-history-keyword-toggle">' +
      '<span class="ui-lib-button__icon ui-lib-icon ui-lib-icon--keyboard-arrow-down" aria-hidden="true"></span>' +
      '<span class="ui-lib-button__label" data-demo-id="org-history-keyword-toggle-label">すべての学習ワードを表示</span>' +
      '</button>' +
      '</div>' +
      '</section>' +

      '<div class="ui-lib-stack ui-lib-stack--md">' +
      '<div class="ui-lib-section-header">' +
      '<div class="ui-lib-section-header__title"><h2 class="ui-lib-toolbar__label">ユーザーリスト</h2></div>' +
      '<div class="ui-lib-section-header__actions"><div class="ui-lib-toolbar"><div class="ui-lib-toolbar__filters">' +
      '<div class="ui-lib-toolbar__item ui-lib-toolbar__item--horizontal">' +
      '<label class="ui-lib-toolbar__label">絞り込み</label>' +
      '<div class="ui-lib-toolbar__control"><div class="ui-input"><input type="text" class="ui-input__control" placeholder="ユーザー名を入力" data-demo-id="org-history-username-filter"></div></div>' +
      '</div>' +
      '</div></div></div>' +
      '</div>' +

      '<section class="ui-lib-panel ui-lib-panel--wide-gap">' +
      '<div class="ui-lib-table-wrapper ui-lib-table-wrapper--no-x-min-width">' +
      '<table class="ui-lib-table">' +
      '<thead><tr class="ui-lib-table__head-row">' +
      '<th class="ui-lib-table__head-cell ui-lib-table__head-cell--left">ユーザー名</th>' +
      '<th class="ui-lib-table__head-cell ui-lib-table__head-cell--left">部門</th>' +
      '<th class="ui-lib-table__head-cell">入社年月</th>' +
      '<th class="ui-lib-table__head-cell">総学習時間</th>' +
      '</tr></thead>' +
      '<tbody data-demo-id="org-history-user-body"></tbody>' +
      '</table>' +
      '</div>' +
      '</section>' +
      '</div>' +

      '</div>';

    container.innerHTML = html;

    var rankingWrap = container.querySelector('[data-demo-id="org-history-ranking-wrap"]');
    var categoryWrap = container.querySelector('[data-demo-id="org-history-category-wrap"]');
    var totalHoursEl = container.querySelector('[data-demo-id="org-history-total-hours"]');
    var keywordListEl = container.querySelector('[data-demo-id="org-history-keyword-list"]');
    var keywordToggleWrap = container.querySelector('[data-demo-id="org-history-keyword-toggle-wrap"]');
    var keywordToggleLabel = container.querySelector('[data-demo-id="org-history-keyword-toggle-label"]');
    var userBody = container.querySelector('[data-demo-id="org-history-user-body"]');
    var includeChildInput = container.querySelector('[data-demo-id="org-history-include-child"]');
    var includeChildWrap = container.querySelector('[data-demo-id="org-history-include-child-wrap"]');

    function renderRanking(topLearners) {
      if (topLearners.length === 0) {
        rankingWrap.innerHTML = '<div class="ui-lib-empty-state ui-lib-empty-state--center ui-lib-empty-state--center-no-height"><div class="ui-lib-empty-state__title">学習データがありません</div></div>';
        return;
      }
      rankingWrap.innerHTML = '<ol class="ui-lib-org-learning-summary__ranking" aria-label="学習時間の長いユーザーランキング">' +
        topLearners.map(function (learner) {
          var topClass = learner.rank === 1 ? "ui-lib-org-learning-summary__ranking-item--top1" : learner.rank === 2 ? "ui-lib-org-learning-summary__ranking-item--top2" : learner.rank === 3 ? "ui-lib-org-learning-summary__ranking-item--top3" : "";
          var normalMod = learner.rank > 3 ? " ui-lib-org-learning-summary__ranking-name--normal" : "";
          var normalModTime = learner.rank > 3 ? " ui-lib-org-learning-summary__ranking-time--normal" : "";
          var rankHidden = learner.rank > 3 ? " ui-lib-org-learning-summary__ranking-rank--hidden" : "";
          return (
            '<li class="ui-lib-org-learning-summary__ranking-item ' + topClass + '">' +
            '<div class="ui-lib-org-learning-summary__ranking-user">' +
            '<span class="ui-lib-org-learning-summary__ranking-rank' + rankHidden + '">' + (learner.rank > 3 ? "-" : learner.rank) + '</span>' +
            '<span class="ui-lib-org-learning-summary__ranking-name' + normalMod + '">' + util.escapeHtml(learner.userName) + '</span>' +
            '</div>' +
            '<span class="ui-lib-org-learning-summary__ranking-time' + normalModTime + '">' + util.formatHours(learner.totalLearningHours) + 'h</span>' +
            '</li>'
          );
        }).join("") +
        '</ol>';
    }

    function renderCategory(categoryHours, totalLearningHours) {
      totalHoursEl.textContent = "（総学習時間：" + util.formatHours(totalLearningHours) + "h）";
      if (categoryHours.length === 0) {
        categoryWrap.innerHTML = '<div class="ui-lib-empty-state ui-lib-empty-state--center ui-lib-empty-state--center-no-height"><div class="ui-lib-empty-state__title">学習データがありません</div></div>';
        return;
      }
      var listHtml = categoryHours.map(function (c, i) {
        return (
          '<li class="ui-lib-org-learning-summary__category-item">' +
          '<span class="ui-lib-org-learning-summary__category-label-wrap">' +
          '<span class="ui-lib-org-learning-summary__category-dot" style="background:' + DONUT_COLORS[i % DONUT_COLORS.length] + '"></span>' +
          '<span class="ui-lib-org-learning-summary__category-label">' + util.escapeHtml(c.categoryName) + '</span>' +
          '</span>' +
          '<span class="ui-lib-org-learning-summary__category-hours">' + util.formatHours(c.hours) + 'h</span>' +
          '</li>'
        );
      }).join("");

      categoryWrap.innerHTML =
        '<div class="ui-lib-org-learning-summary__category-wrap">' +
        '<ul class="ui-lib-org-learning-summary__category-list" aria-label="カテゴリ別学習時間">' + listHtml + '</ul>' +
        '<div class="ui-lib-org-learning-summary__donut" data-demo-id="org-history-donut" role="img" aria-label="カテゴリ別学習時間 ドーナツチャート">' +
        '<div class="ui-lib-org-learning-summary__donut-center">' +
        '<span class="ui-lib-org-learning-summary__donut-total-label">TOTAL</span>' +
        '<span class="ui-lib-org-learning-summary__donut-total-value">' + util.formatHours(totalLearningHours) + '<span class="ui-lib-org-learning-summary__donut-total-unit">h</span></span>' +
        '</div>' +
        '</div>' +
        '</div>';

      var donutEl = container.querySelector('[data-demo-id="org-history-donut"]');
      var gradient = util.buildConicGradient(categoryHours.map(function (c) { return c.hours; }), DONUT_COLORS);
      if (gradient) {
        donutEl.style.setProperty("--ui-lib-org-learning-summary-donut-gradient", gradient);
      }
    }

    function renderKeywords() {
      var keywords = data.orgAcquiredKeywords;
      var visible = state.keywordExpanded ? keywords : keywords.slice(0, KEYWORD_INITIAL_COUNT);
      keywordListEl.innerHTML = visible.map(function (k) {
        return '<span class="ui-lib-tag ui-lib-tag--keyword ui-lib-tag--keyword-active" title="' + util.escapeHtml(k.explanation) + '（獲得人数：' + k.acquiredUserCount + '名）">' + util.escapeHtml(k.keyword) + '</span>';
      }).join("");
      keywordToggleWrap.style.display = keywords.length > KEYWORD_INITIAL_COUNT ? "" : "none";
      keywordToggleLabel.textContent = state.keywordExpanded ? "学習ワードをたたむ" : "すべての学習ワードを表示";
    }

    function renderUserTable() {
      var deptId = state.departmentId ? Number(state.departmentId) : null;
      var users = data.getOrgLearningUsers(deptId).filter(function (u) {
        return !state.userNameFilter || u.userName.indexOf(state.userNameFilter) !== -1;
      }).slice().sort(function (a, b) { return b.totalLearningHours - a.totalLearningHours; });

      if (users.length === 0) {
        userBody.innerHTML = '<tr class="ui-lib-table__row"><td class="ui-lib-table__cell" colspan="4">データがありません。</td></tr>';
        return;
      }

      userBody.innerHTML = users.map(function (u) {
        return (
          '<tr class="ui-lib-table__row">' +
          '<td class="ui-lib-table__cell ui-lib-table__cell--left ui-lib-table__cell--ellipsis">' + userCellHtml(u.userName) + '</td>' +
          '<td class="ui-lib-table__cell ui-lib-table__cell--left">' + util.escapeHtml(u.departmentName) + '</td>' +
          '<td class="ui-lib-table__cell">' + formatEmployment(u.employmentStartDate) + '</td>' +
          '<td class="ui-lib-table__cell">' + util.formatHours(u.totalLearningHours) + 'h</td>' +
          '</tr>'
        );
      }).join("");
    }

    function renderSummary() {
      var deptId = state.departmentId ? Number(state.departmentId) : null;
      var summary = data.getOrgLearningSummary(deptId);
      renderRanking(summary.topLearners);
      renderCategory(summary.categoryHours, summary.totalLearningHours);
    }

    function refreshAll() {
      renderSummary();
      renderUserTable();
    }

    container.querySelector('[data-demo-id="org-history-dept-filter"]').addEventListener("change", function (e) {
      state.departmentId = e.target.value;
      if (state.departmentId) {
        includeChildInput.disabled = false;
        includeChildWrap.classList.remove("ui-lib-checkbox--disabled");
      } else {
        includeChildInput.disabled = true;
        includeChildInput.checked = false;
        includeChildWrap.classList.add("ui-lib-checkbox--disabled");
        state.includeChildDept = false;
      }
      refreshAll();
    });
    includeChildInput.addEventListener("change", function (e) {
      state.includeChildDept = e.target.checked;
      // このデモの部門はフラット構造のため、配下部門を含めても対象ユーザーは変わらない。
    });
    container.querySelector('[data-demo-id="org-history-username-filter"]').addEventListener("input", function (e) {
      state.userNameFilter = e.target.value;
      renderUserTable();
    });
    container.querySelector('[data-demo-id="org-history-keyword-toggle"]').addEventListener("click", function () {
      state.keywordExpanded = !state.keywordExpanded;
      renderKeywords();
    });

    renderKeywords();
    refreshAll();
  }

  window.GPMock.registerScreen("org-learning-history", {
    title: "組織の学習履歴",
    menuKey: "org-history",
    breadcrumb: [
      { title: "組織の学習履歴" }
    ],
    render: render
  });
})();
