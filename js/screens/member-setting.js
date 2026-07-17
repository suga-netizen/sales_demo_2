/*
 * 画面8: 配信対象ユーザーを設定  URL(本番): /Company/Delivery/MemberSetting
 * 本番ビュー: Areas/Company/Views/Delivery/MemberSetting.cshtml
 * このデモでは配信グループ9002「ハラスメント防止研修【計画中】」の対象者編集を模擬する。
 * 部門の絞込は本番同様フラットな<select>（ツリーではない）。
 */
(function () {
  "use strict";

  var util = window.GPMock.util;
  var TARGET_GROUP_ID = 9002;

  function formatEmployment(dateStr) {
    if (!dateStr) return "-";
    return dateStr.slice(0, 7).replace("-", "/");
  }

  function userCellHtml(user) {
    return (
      '<div class="ui-lib-user-cell">' +
      '<div class="ui-lib-user-cell__avatar ui-lib-user-cell__avatar--initial"><span class="ui-lib-user-cell__initial">' + util.escapeHtml(util.avatarInitial(user.name)) + '</span></div>' +
      '<div class="ui-lib-user-cell__body"><div class="ui-lib-user-cell__name">' + util.escapeHtml(user.name) + '</div></div>' +
      '</div>'
    );
  }

  function render(container) {
    var data = window.DEMO_DATA;
    var selectedIds = (data.memberSettingInitialSelection[TARGET_GROUP_ID] || []).slice();
    var modalIds = [];
    var filters = { keyword: "", departmentId: "", from: "", to: "" };

    var deptOptionsHtml = data.departments.map(function (d) {
      return '<option value="' + d.id + '">' + util.escapeHtml(d.name) + '</option>';
    }).join("");

    var html =
      '<h1 class="ui-lib-headline ui-lib-headline--1">配信対象ユーザーを設定</h1>' +

      '<div class="ui-lib-panel" data-demo-id="member-setting-panel">' +
      '<h2 class="ui-lib-headline ui-lib-headline--2">ユーザーを選択</h2>' +

      '<div class="ui-lib-group ui-lib-group--horizontal">' +
      '<button class="ui-lib-button ui-lib-button--secondary ui-lib-button--big" type="button" data-demo-id="member-setting-open-modal">' +
      '<span class="ui-lib-button__icon ui-lib-icon ui-lib-icon--data-table" aria-hidden="true"></span>' +
      '<span class="ui-lib-button__label">ユーザーを選択</span>' +
      '</button>' +
      '</div>' +

      '<div class="ui-lib-table-wrapper" data-demo-id="member-setting-selected-wrapper">' +
      '<table class="ui-lib-table">' +
      '<thead><tr class="ui-lib-table__head-row">' +
      '<th class="ui-lib-table__head-cell ui-lib-table__head-cell--left"><span class="ui-lib-table__head-label">ユーザー名</span></th>' +
      '<th class="ui-lib-table__head-cell ui-lib-table__head-cell--left"><span class="ui-lib-table__head-label">所属部門</span></th>' +
      '<th class="ui-lib-table__head-cell"><span class="ui-lib-table__head-label">性別</span></th>' +
      '<th class="ui-lib-table__head-cell"><span class="ui-lib-table__head-label">入社年月</span></th>' +
      '<th class="ui-lib-table__head-cell ui-lib-table__head-cell--actions"></th>' +
      '</tr></thead>' +
      '<tbody data-demo-id="member-setting-selected-body"></tbody>' +
      '</table>' +
      '</div>' +

      '<div class="ui-lib-empty-state ui-lib-empty-state--center" data-demo-id="member-setting-empty-state">' +
      '<div class="ui-lib-empty-state__title">選択中のユーザーはいません。</div>' +
      '<div class="ui-lib-empty-state__description">「ユーザーを選択」ボタンからユーザーを選択してください。</div>' +
      '</div>' +

      '<div class="ui-lib-group ui-lib-group--horizontal">' +
      '<button class="ui-lib-button ui-lib-button--text ui-lib-button--lg" type="button" data-nav-route="delivery-list">戻る</button>' +
      '<button class="ui-lib-button ui-lib-button--primary ui-lib-button--lg" type="button" data-nav-route="delivery-list" data-demo-id="member-setting-submit">設定する</button>' +
      '</div>' +
      '</div>' +

      '<div class="ui-lib-modal" data-demo-id="member-setting-modal">' +
      '<div class="ui-lib-modal__backdrop" data-demo-id="member-setting-modal-backdrop"></div>' +
      '<div class="ui-lib-modal__dialog" role="dialog" aria-modal="true">' +
      '<div class="ui-lib-modal__content">' +
      '<div class="ui-lib-stack ui-lib-stack--md">' +

      '<div class="ui-lib-toolbar"><div class="ui-lib-toolbar__filters">' +
      '<div class="ui-lib-toolbar__item ui-lib-toolbar__item--horizontal">' +
      '<div class="ui-lib-toolbar__control"><div class="ui-search">' +
      '<input type="search" class="ui-search__control" placeholder="ユーザー名で検索" data-demo-id="member-setting-search-keyword">' +
      '<span class="ui-search__icon ui-lib-icon ui-lib-icon--search" aria-hidden="true"></span>' +
      '</div></div>' +
      '</div>' +
      '<div class="ui-lib-toolbar__item ui-lib-toolbar__item--horizontal ui-lib-toolbar__item--select-fixed">' +
      '<div class="ui-lib-toolbar__control"><div class="ui-lib-select-group"><div class="ui-lib-select">' +
      '<select class="ui-lib-select__control" data-demo-id="member-setting-search-dept">' +
      '<option value="">所属部門を選択</option>' + deptOptionsHtml +
      '</select>' +
      '</div></div></div>' +
      '</div>' +
      '<div class="ui-lib-toolbar__item ui-lib-toolbar__item--horizontal">' +
      '<label class="ui-lib-toolbar__label">入社年月</label>' +
      '<div class="ui-lib-toolbar__control"><div class="ui-lib-date-range">' +
      '<div class="ui-lib-date-input ui-lib-date-input--empty"><input type="text" class="ui-lib-date-input__control" placeholder="開始日" data-demo-id="member-setting-search-from"></div>' +
      '<span class="ui-lib-date-range__separator">～</span>' +
      '<div class="ui-lib-date-input ui-lib-date-input--empty"><input type="text" class="ui-lib-date-input__control" placeholder="終了日" data-demo-id="member-setting-search-to"></div>' +
      '</div></div>' +
      '</div>' +
      '</div></div>' +

      '<div class="ui-lib-table-wrapper ui-lib-table-wrapper--max-25 ui-lib-table-wrapper--min-12">' +
      '<div class="ui-lib-table-bulk">' +
      '<label class="ui-lib-checkbox ui-lib-checkbox--tri ui-lib-table-bulk__checkbox">' +
      '<input type="checkbox" class="ui-lib-checkbox__input" data-demo-id="member-setting-check-all">' +
      '<span class="ui-lib-checkbox__box"></span>' +
      '</label>' +
      '<div class="ui-lib-action-menu" data-demo-id="member-setting-bulk-menu">' +
      '<button type="button" class="ui-lib-table-bulk__button" data-demo-id="member-setting-bulk-toggle"><span class="ui-lib-table-bulk__label">一括操作</span></button>' +
      '<div class="ui-lib-action-menu__panel" data-demo-id="member-setting-bulk-panel">' +
      '<button type="button" class="ui-lib-action-menu__item" data-demo-id="member-setting-bulk-select-all">表示中を全て選択</button>' +
      '<button type="button" class="ui-lib-action-menu__item" data-demo-id="member-setting-bulk-clear">表示中の選択を解除</button>' +
      '</div>' +
      '</div>' +
      '</div>' +
      '<table class="ui-lib-table">' +
      '<thead class="ui-lib-table__head"><tr class="ui-lib-table__head-row">' +
      '<th class="ui-lib-table__head-cell ui-lib-table__head-cell--checkbox"></th>' +
      '<th class="ui-lib-table__head-cell ui-lib-table__head-cell--left">ユーザー名</th>' +
      '<th class="ui-lib-table__head-cell ui-lib-table__head-cell--left">所属部門</th>' +
      '<th class="ui-lib-table__head-cell">性別</th>' +
      '<th class="ui-lib-table__head-cell">入社年月</th>' +
      '</tr></thead>' +
      '<tbody data-demo-id="member-setting-modal-body"></tbody>' +
      '</table>' +
      '</div>' +

      '<div class="ui-lib-group ui-lib-group--horizontal ui-lib-group--center">' +
      '<button class="ui-lib-button ui-lib-button--text ui-lib-button--lg" type="button" data-demo-id="member-setting-modal-cancel">キャンセル</button>' +
      '<button class="ui-lib-button ui-lib-button--primary ui-lib-button--lg" type="button" data-demo-id="member-setting-modal-apply">' +
      '<span data-demo-id="member-setting-apply-label">0人のユーザーを選択する</span>' +
      '</button>' +
      '</div>' +

      '</div>' +
      '</div>' +
      '</div>' +
      '</div>';

    container.innerHTML = html;

    var selectedBody = container.querySelector('[data-demo-id="member-setting-selected-body"]');
    var emptyState = container.querySelector('[data-demo-id="member-setting-empty-state"]');
    var selectedWrapper = container.querySelector('[data-demo-id="member-setting-selected-wrapper"]');
    var modal = container.querySelector('[data-demo-id="member-setting-modal"]');
    var modalBody = container.querySelector('[data-demo-id="member-setting-modal-body"]');
    var applyLabel = container.querySelector('[data-demo-id="member-setting-apply-label"]');
    var checkAllInput = container.querySelector('[data-demo-id="member-setting-check-all"]');
    var bulkPanel = container.querySelector('[data-demo-id="member-setting-bulk-panel"]');

    function renderSelectedTable() {
      if (selectedIds.length === 0) {
        selectedWrapper.style.display = "none";
        emptyState.style.display = "";
        selectedBody.innerHTML = "";
        return;
      }
      selectedWrapper.style.display = "";
      emptyState.style.display = "none";
      selectedBody.innerHTML = selectedIds.map(function (userId) {
        var user = data.findUser(userId);
        if (!user) return "";
        return (
          '<tr class="ui-lib-table__row">' +
          '<td class="ui-lib-table__cell ui-lib-table__cell--left ui-lib-table__cell--ellipsis">' + userCellHtml(user) + '</td>' +
          '<td class="ui-lib-table__cell ui-lib-table__cell--left">' + util.escapeHtml(data.findDeptName(user.departmentId)) + '</td>' +
          '<td class="ui-lib-table__cell">' + util.escapeHtml(user.gender) + '</td>' +
          '<td class="ui-lib-table__cell">' + formatEmployment(user.employmentStartDate) + '</td>' +
          '<td class="ui-lib-table__cell">' +
          '<button class="ui-lib-button ui-lib-button--text ui-lib-button--sm" type="button" data-demo-id="member-setting-remove" data-user-id="' + userId + '">' +
          '<span class="ui-lib-icon ui-lib-icon--delete" aria-hidden="true"></span>' +
          '</button>' +
          '</td>' +
          '</tr>'
        );
      }).join("");

      selectedBody.querySelectorAll('[data-demo-id="member-setting-remove"]').forEach(function (btn) {
        btn.addEventListener("click", function () {
          var id = Number(btn.getAttribute("data-user-id"));
          selectedIds = selectedIds.filter(function (x) { return x !== id; });
          renderSelectedTable();
        });
      });
    }

    function getFilteredCandidates() {
      return data.users.filter(function (u) {
        if (filters.keyword && u.name.indexOf(filters.keyword) === -1) return false;
        if (filters.departmentId && u.departmentId !== Number(filters.departmentId)) return false;
        if (filters.from && u.employmentStartDate < filters.from) return false;
        if (filters.to && u.employmentStartDate > filters.to) return false;
        return true;
      });
    }

    function updateApplyLabel() {
      applyLabel.textContent = modalIds.length + "人のユーザーを選択する";
    }

    function updateCheckAllState() {
      var candidates = getFilteredCandidates();
      var checkedCount = candidates.filter(function (u) { return modalIds.indexOf(u.id) !== -1; }).length;
      if (candidates.length === 0 || checkedCount === 0) {
        checkAllInput.checked = false;
        checkAllInput.indeterminate = false;
      } else if (checkedCount === candidates.length) {
        checkAllInput.checked = true;
        checkAllInput.indeterminate = false;
      } else {
        checkAllInput.checked = false;
        checkAllInput.indeterminate = true;
      }
    }

    function renderModalTable() {
      var candidates = getFilteredCandidates();
      if (candidates.length === 0) {
        modalBody.innerHTML = '<tr class="ui-lib-table__row"><td class="ui-lib-table__cell" colspan="5">該当するユーザーがいません。</td></tr>';
      } else {
        modalBody.innerHTML = candidates.map(function (user) {
          var checked = modalIds.indexOf(user.id) !== -1;
          return (
            '<tr class="ui-lib-table__row ui-lib-table__row--clickable" data-demo-id="member-setting-modal-row" data-user-id="' + user.id + '">' +
            '<td class="ui-lib-table__cell ui-lib-table__cell--checkbox">' +
            '<label class="ui-lib-checkbox"><input type="checkbox" class="ui-lib-checkbox__input" data-demo-id="member-setting-modal-checkbox" data-user-id="' + user.id + '"' + (checked ? " checked" : "") + '><span class="ui-lib-checkbox__box"></span></label>' +
            '</td>' +
            '<td class="ui-lib-table__cell ui-lib-table__cell--left ui-lib-table__cell--ellipsis">' + userCellHtml(user) + '</td>' +
            '<td class="ui-lib-table__cell ui-lib-table__cell--left">' + util.escapeHtml(data.findDeptName(user.departmentId)) + '</td>' +
            '<td class="ui-lib-table__cell">' + util.escapeHtml(user.gender) + '</td>' +
            '<td class="ui-lib-table__cell">' + formatEmployment(user.employmentStartDate) + '</td>' +
            '</tr>'
          );
        }).join("");
      }

      modalBody.querySelectorAll('[data-demo-id="member-setting-modal-checkbox"]').forEach(function (cb) {
        cb.addEventListener("click", function (e) { e.stopPropagation(); });
        cb.addEventListener("change", function () {
          var id = Number(cb.getAttribute("data-user-id"));
          toggleModalId(id, cb.checked);
        });
      });
      modalBody.querySelectorAll('[data-demo-id="member-setting-modal-row"]').forEach(function (row) {
        row.addEventListener("click", function () {
          var id = Number(row.getAttribute("data-user-id"));
          toggleModalId(id, modalIds.indexOf(id) === -1);
        });
      });

      updateCheckAllState();
      updateApplyLabel();
    }

    function toggleModalId(id, shouldSelect) {
      var idx = modalIds.indexOf(id);
      if (shouldSelect && idx === -1) {
        modalIds.push(id);
      } else if (!shouldSelect && idx !== -1) {
        modalIds.splice(idx, 1);
      }
      renderModalTable();
    }

    function openModal() {
      modalIds = selectedIds.slice();
      filters = { keyword: "", departmentId: "", from: "", to: "" };
      container.querySelector('[data-demo-id="member-setting-search-keyword"]').value = "";
      container.querySelector('[data-demo-id="member-setting-search-dept"]').value = "";
      container.querySelector('[data-demo-id="member-setting-search-from"]').value = "";
      container.querySelector('[data-demo-id="member-setting-search-to"]').value = "";
      renderModalTable();
      modal.classList.add("is-open");
    }

    function closeModal() {
      modal.classList.remove("is-open");
    }

    container.querySelector('[data-demo-id="member-setting-open-modal"]').addEventListener("click", openModal);
    container.querySelector('[data-demo-id="member-setting-modal-backdrop"]').addEventListener("click", closeModal);
    container.querySelector('[data-demo-id="member-setting-modal-cancel"]').addEventListener("click", closeModal);
    container.querySelector('[data-demo-id="member-setting-modal-apply"]').addEventListener("click", function () {
      selectedIds = modalIds.slice();
      renderSelectedTable();
      closeModal();
    });

    container.querySelector('[data-demo-id="member-setting-search-keyword"]').addEventListener("input", function (e) {
      filters.keyword = e.target.value;
      renderModalTable();
    });
    container.querySelector('[data-demo-id="member-setting-search-dept"]').addEventListener("change", function (e) {
      filters.departmentId = e.target.value;
      renderModalTable();
    });
    container.querySelector('[data-demo-id="member-setting-search-from"]').addEventListener("change", function (e) {
      filters.from = e.target.value;
      renderModalTable();
    });
    container.querySelector('[data-demo-id="member-setting-search-to"]').addEventListener("change", function (e) {
      filters.to = e.target.value;
      renderModalTable();
    });

    checkAllInput.addEventListener("change", function () {
      var candidates = getFilteredCandidates();
      if (checkAllInput.checked) {
        candidates.forEach(function (u) { if (modalIds.indexOf(u.id) === -1) modalIds.push(u.id); });
      } else {
        var candidateIds = candidates.map(function (u) { return u.id; });
        modalIds = modalIds.filter(function (id) { return candidateIds.indexOf(id) === -1; });
      }
      renderModalTable();
    });

    container.querySelector('[data-demo-id="member-setting-bulk-toggle"]').addEventListener("click", function (e) {
      e.stopPropagation();
      bulkPanel.classList.toggle("ui-lib-action-menu__panel--open");
    });
    document.addEventListener("click", function () {
      bulkPanel.classList.remove("ui-lib-action-menu__panel--open");
    });
    container.querySelector('[data-demo-id="member-setting-bulk-select-all"]').addEventListener("click", function () {
      getFilteredCandidates().forEach(function (u) { if (modalIds.indexOf(u.id) === -1) modalIds.push(u.id); });
      renderModalTable();
    });
    container.querySelector('[data-demo-id="member-setting-bulk-clear"]').addEventListener("click", function () {
      var candidateIds = getFilteredCandidates().map(function (u) { return u.id; });
      modalIds = modalIds.filter(function (id) { return candidateIds.indexOf(id) === -1; });
      renderModalTable();
    });

    container.querySelectorAll("[data-nav-route]").forEach(function (el) {
      el.addEventListener("click", function () {
        window.GPMock.router.go(el.getAttribute("data-nav-route"));
      });
    });

    renderSelectedTable();
  }

  window.GPMock.registerScreen("member-setting", {
    title: "配信対象ユーザーを設定",
    menuKey: "delivery",
    breadcrumb: [
      { title: "教育計画を立てる", route: "delivery-list" },
      { title: "配信対象ユーザーを設定する" }
    ],
    render: render
  });
})();
