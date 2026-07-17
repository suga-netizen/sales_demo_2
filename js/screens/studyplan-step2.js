/*
 * 画面6: 配信計画を作成（STEP2 コース登録）  URL(本番): /Company/StudyPlan/Step2
 * 本番ビュー: Areas/Company/Views/StudyPlan/Step2.cshtml, _CourseSelectModal.cshtml
 */
(function () {
  "use strict";

  var util = window.GPMock.util;

  // モーダルを開いている間だけ使う一時選択状態（キャンセルなら破棄、選択するなら確定）
  var modalSelectedIds = null;

  function courseThumbUrl(course) {
    return util.coursePlaceholderImage(course.code);
  }

  function sourceTagHtml(course) {
    return course.isMarket
      ? '<span class="ui-lib-course-source-tag ui-lib-course-source-tag--market">マーケット</span>'
      : '<span class="ui-lib-course-source-tag ui-lib-course-source-tag--inhouse">自社</span>';
  }

  function categoryNames(course) {
    var cats = window.DEMO_DATA.categories || [];
    return (course.categoryIds || []).map(function (id) {
      var c = cats.filter(function (x) { return x.id === id; })[0];
      return c ? c.name : "";
    }).filter(Boolean);
  }

  // ---- 選択中コース一覧（並べ替え可能） ----
  function renderSelectedList() {
    var wizard = window.DEMO_DATA.deliveryWizard;
    var ids = wizard.selectedCourseIds || [];
    if (!ids.length) {
      return '<div class="ui-lib-empty-state ui-lib-empty-state--center"><div class="ui-lib-empty-state__title">選択中のコースはありません。</div><div class="ui-lib-empty-state__description">上のボタンからコースを追加してください。</div></div>';
    }
    return ids.map(function (courseId, index) {
      var course = window.DEMO_DATA.findCourse(courseId);
      if (!course) return "";
      var isFirst = index === 0;
      var isLast = index === ids.length - 1;
      var controlsHtml =
        (!isFirst ? '<button type="button" class="ui-lib-course-item-sortable__btn-move" data-move="up" data-course-id="' + courseId + '" aria-label="上へ移動"><span class="ui-lib-icon ui-lib-icon--keyboard-arrow-up" aria-hidden="true"></span></button>' : "") +
        (!isLast ? '<button type="button" class="ui-lib-course-item-sortable__btn-move" data-move="down" data-course-id="' + courseId + '" aria-label="下へ移動"><span class="ui-lib-icon ui-lib-icon--keyboard-arrow-down" aria-hidden="true"></span></button>' : "");

      return (
        '<div class="ui-lib-course-item-sortable" data-demo-id="selected-course-' + courseId + '">' +
        '<div class="ui-lib-course-item-sortable__controls">' + controlsHtml + '</div>' +
        '<div class="ui-lib-course-item-sortable__card">' +
        '<div class="ui-lib-course-card-simple">' +
        '<img class="ui-lib-course-card-simple__thumb" src="' + courseThumbUrl(course) + '" alt="コースサムネイル">' +
        '<div class="ui-lib-course-card-simple__main">' +
        '<p class="ui-lib-course-card-simple__title">' + util.escapeHtml(course.name) + '</p>' +
        '<p class="ui-lib-course-card-simple__code">コースコード：' + util.escapeHtml(course.code) + '</p>' +
        '<div class="ui-lib-course-card-simple__category-list">' +
        categoryNames(course).map(function (n) { return '<span class="ui-lib-course-card-simple__category">' + util.escapeHtml(n) + '</span>'; }).join("") +
        sourceTagHtml(course) +
        '</div>' +
        '</div>' +
        '</div>' +
        '</div>' +
        '<button type="button" class="ui-lib-course-item-sortable__delete" aria-label="コースを削除" data-remove="1" data-course-id="' + courseId + '"><span class="ui-lib-icon ui-lib-icon--delete" aria-hidden="true"></span></button>' +
        '</div>'
      );
    }).join("");
  }

  // ---- モーダル内のコース一覧（絞込・検索・チェックトグル） ----
  function readModalFilters(modalEl) {
    return {
      keyword: (modalEl.querySelector("[data-course-search-keyword]").value || "").trim().toLowerCase(),
      inhouse: modalEl.querySelector('[data-course-source-checkbox="inhouse"]').checked,
      market: modalEl.querySelector('[data-course-source-checkbox="market"]').checked
    };
  }

  function renderModalList(modalEl) {
    var filters = readModalFilters(modalEl);
    var listEl = modalEl.querySelector("[data-course-modal-list]");
    var courses = (window.DEMO_DATA.courses || []).filter(function (course) {
      if (course.isMarket && !filters.market) return false;
      if (!course.isMarket && !filters.inhouse) return false;
      if (filters.keyword) {
        var haystack = (course.name + " " + course.code).toLowerCase();
        if (haystack.indexOf(filters.keyword) === -1) return false;
      }
      return true;
    });

    if (!courses.length) {
      listEl.innerHTML = '<div class="ui-lib-empty-state ui-lib-empty-state--center ui-lib-empty-state--center-no-height"><div class="ui-lib-empty-state__title">条件に一致するコースがありません。</div></div>';
      return;
    }

    listEl.innerHTML = courses.map(function (course) {
      var checked = modalSelectedIds.indexOf(course.id) !== -1;
      return (
        '<div class="ui-lib-course-item-selectable' + (checked ? " ui-lib-course-item-selectable--checked" : "") + '" data-course-select-item data-course-id="' + course.id + '">' +
        '<span class="ui-lib-course-item-selectable__check">' +
        '<span class="ui-lib-course-item-selectable__box"><span class="ui-lib-icon ui-lib-icon--check" aria-hidden="true"></span></span>' +
        '</span>' +
        '<div class="ui-lib-course-item-selectable__card">' +
        '<div class="ui-lib-course-card-simple">' +
        '<img class="ui-lib-course-card-simple__thumb" src="' + courseThumbUrl(course) + '" alt="コースサムネイル">' +
        '<div class="ui-lib-course-card-simple__main">' +
        '<p class="ui-lib-course-card-simple__title">' + util.escapeHtml(course.name) + '</p>' +
        '<p class="ui-lib-course-card-simple__code">コースコード：' + util.escapeHtml(course.code) + '</p>' +
        '<div class="ui-lib-course-card-simple__category-list">' +
        categoryNames(course).map(function (n) { return '<span class="ui-lib-course-card-simple__category">' + util.escapeHtml(n) + '</span>'; }).join("") +
        sourceTagHtml(course) +
        '</div>' +
        '</div>' +
        '</div>' +
        '</div>' +
        '</div>'
      );
    }).join("");

    listEl.querySelectorAll("[data-course-select-item]").forEach(function (item) {
      item.addEventListener("click", function () {
        var id = Number(item.getAttribute("data-course-id"));
        var idx = modalSelectedIds.indexOf(id);
        if (idx === -1) {
          modalSelectedIds.push(id);
        } else {
          modalSelectedIds.splice(idx, 1);
        }
        item.classList.toggle("ui-lib-course-item-selectable--checked", modalSelectedIds.indexOf(id) !== -1);
      });
    });
  }

  function modalHtml() {
    return (
      '<div class="ui-lib-modal ui-lib-content-select-modal" id="course-select-modal" data-demo-id="course-select-modal" aria-hidden="true">' +
      '<div class="ui-lib-modal__backdrop" data-modal-close></div>' +
      '<div class="ui-lib-modal__dialog" role="dialog" aria-modal="true">' +
      '<div class="ui-lib-modal__content">' +
      '<div class="ui-lib-modal__header">' +
      '<h2 class="ui-lib-modal__title ui-lib-headline ui-lib-headline--2 ui-lib-headline--no-margin">コースを追加</h2>' +
      '<button type="button" class="ui-lib-modal__close" data-modal-close aria-label="閉じる"><span class="ui-lib-icon ui-lib-icon--close" aria-hidden="true"></span></button>' +
      '</div>' +
      '<div class="ui-lib-toolbar">' +
      '<div class="ui-lib-toolbar__filters">' +
      '<div class="ui-lib-toolbar__item ui-lib-toolbar__item--horizontal ui-lib-toolbar__item--field">' +
      '<div class="ui-search"><input type="search" class="ui-search__control" placeholder="コース名やコードで検索" data-course-search-keyword><span class="ui-search__icon ui-lib-icon ui-lib-icon--search" aria-hidden="true"></span></div>' +
      '</div>' +
      '<div class="ui-lib-toolbar__item ui-lib-toolbar__item--inline ui-lib-content-select-modal__owner-filters">' +
      '<label class="ui-lib-checkbox"><input type="checkbox" class="ui-lib-checkbox__input" data-course-source-checkbox="inhouse" checked><span class="ui-lib-checkbox__box"></span><span class="ui-lib-checkbox__label">自社コース</span></label>' +
      '<label class="ui-lib-checkbox"><input type="checkbox" class="ui-lib-checkbox__input" data-course-source-checkbox="market" checked><span class="ui-lib-checkbox__box"></span><span class="ui-lib-checkbox__label">マーケット</span></label>' +
      '</div>' +
      '</div>' +
      '</div>' +
      '<h3 class="ui-lib-headline ui-lib-headline--3">コース一覧</h3>' +
      '<div class="ui-lib-content-select-modal__list" data-course-modal-list data-demo-id="course-select-modal-list"></div>' +
      '<div class="ui-lib-group ui-lib-group--horizontal ui-lib-group--center">' +
      '<button type="button" class="ui-lib-button ui-lib-button--text ui-lib-button--lg" data-modal-close data-demo-id="course-modal-cancel">キャンセル</button>' +
      '<button type="button" class="ui-lib-button ui-lib-button--primary ui-lib-button--lg" data-demo-id="course-modal-confirm">選択する</button>' +
      '</div>' +
      '</div>' +
      '</div>' +
      '</div>'
    );
  }

  function render(container) {
    var wizard = window.DEMO_DATA.deliveryWizard;
    var renderStepper = window.GPMock._deliveryStepper;

    var html =
      '<h1 class="ui-lib-headline ui-lib-headline--1">配信計画を作成</h1>' +
      renderStepper(2) +
      '<div class="ui-lib-panel" data-demo-id="studyplan-step2-panel">' +

      '<h2 class="ui-lib-headline ui-lib-headline--2">コースを選択</h2>' +
      '<div class="ui-lib-group ui-lib-group--horizontal">' +
      '<button type="button" class="ui-lib-button ui-lib-button--secondary ui-lib-button--big" data-demo-id="step2-open-modal">' +
      '<span class="ui-lib-button__icon ui-lib-icon ui-lib-icon--add" aria-hidden="true"></span>' +
      '<span class="ui-lib-button__label">コースを追加</span>' +
      '</button>' +
      '</div>' +

      '<h2 class="ui-lib-headline ui-lib-headline--2">選択中のコース</h2>' +
      '<div class="ui-lib-stack ui-lib-stack--md" data-demo-id="step2-selected-list">' + renderSelectedList() + '</div>' +

      '<div class="ui-lib-group ui-lib-group--horizontal">' +
      '<button type="button" class="ui-lib-button ui-lib-button--text ui-lib-button--lg" data-nav-route="studyplan-step1" data-demo-id="step2-back"><span class="ui-lib-button__icon ui-lib-icon ui-lib-icon--arrow-back" aria-hidden="true"></span><span class="ui-lib-button__label">前に戻る</span></button>' +
      '<button type="button" class="ui-lib-button ui-lib-button--primary ui-lib-button--lg" data-nav-route="studyplan-step3" data-demo-id="step2-next"><span class="ui-lib-button__label">次に進む</span><span class="ui-lib-button__icon ui-lib-icon ui-lib-icon--arrow-forward" aria-hidden="true"></span></button>' +
      '</div>' +

      '</div>' +
      modalHtml();

    container.innerHTML = html;

    container.querySelectorAll("[data-nav-route]").forEach(function (el) {
      el.addEventListener("click", function () {
        window.GPMock.router.go(el.getAttribute("data-nav-route"));
      });
    });

    // 並べ替え・削除
    container.querySelectorAll('[data-move="up"]').forEach(function (btn) {
      btn.addEventListener("click", function () {
        var id = Number(btn.getAttribute("data-course-id"));
        var ids = wizard.selectedCourseIds;
        var idx = ids.indexOf(id);
        if (idx > 0) {
          var tmp = ids[idx - 1];
          ids[idx - 1] = ids[idx];
          ids[idx] = tmp;
          render(container);
        }
      });
    });
    container.querySelectorAll('[data-move="down"]').forEach(function (btn) {
      btn.addEventListener("click", function () {
        var id = Number(btn.getAttribute("data-course-id"));
        var ids = wizard.selectedCourseIds;
        var idx = ids.indexOf(id);
        if (idx !== -1 && idx < ids.length - 1) {
          var tmp = ids[idx + 1];
          ids[idx + 1] = ids[idx];
          ids[idx] = tmp;
          render(container);
        }
      });
    });
    container.querySelectorAll("[data-remove]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var id = Number(btn.getAttribute("data-course-id"));
        var ids = wizard.selectedCourseIds;
        var idx = ids.indexOf(id);
        if (idx !== -1) {
          ids.splice(idx, 1);
          render(container);
        }
      });
    });

    // モーダルの開閉
    var modalEl = container.querySelector("#course-select-modal");
    function openModal() {
      modalSelectedIds = wizard.selectedCourseIds.slice();
      renderModalList(modalEl);
      modalEl.classList.add("is-open");
      modalEl.setAttribute("aria-hidden", "false");
    }
    function closeModal() {
      modalEl.classList.remove("is-open");
      modalEl.setAttribute("aria-hidden", "true");
      modalSelectedIds = null;
    }
    container.querySelector("[data-demo-id='step2-open-modal']").addEventListener("click", openModal);
    modalEl.querySelectorAll("[data-modal-close]").forEach(function (el) {
      el.addEventListener("click", closeModal);
    });
    modalEl.querySelectorAll("[data-course-search-keyword], [data-course-source-checkbox]").forEach(function (el) {
      el.addEventListener("input", function () { renderModalList(modalEl); });
      el.addEventListener("change", function () { renderModalList(modalEl); });
    });
    modalEl.querySelector("[data-demo-id='course-modal-confirm']").addEventListener("click", function () {
      wizard.selectedCourseIds = modalSelectedIds.slice();
      closeModal();
      render(container);
    });
  }

  window.GPMock.registerScreen("studyplan-step2", {
    title: "配信計画を作成（Step2）",
    menuKey: "delivery",
    breadcrumb: [
      { title: "教育計画を立てる", route: "delivery-list" },
      { title: "配信計画を作成" }
    ],
    render: render
  });
})();
