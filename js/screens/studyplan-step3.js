/*
 * 画面7: 配信計画を作成（STEP3 配信設定）  URL(本番): /Company/StudyPlan/Step3
 * 本番ビュー: Areas/Company/Views/StudyPlan/Step3.cshtml, Views/Shared/Delivery/_TrainingSectionFields.cshtml
 */
(function () {
  "use strict";

  var util = window.GPMock.util;

  function courseThumbUrl(course) {
    return util.coursePlaceholderImage(course.code);
  }

  function dateInputHtml(id, value) {
    return '<div class="ui-lib-date-input"><input type="date" class="ui-lib-date-input__control" id="' + id + '" value="' + (value || "") + '" data-demo-id="' + id + '"></div>';
  }

  function timeInputHtml(id, value, ariaLabel) {
    return '<div class="ui-lib-time-input"><input type="time" class="ui-lib-time-input__control" id="' + id + '" value="' + (value || "") + '" aria-label="' + ariaLabel + '" data-demo-id="' + id + '"></div>';
  }

  function textInputHtml(id, value, placeholder) {
    return '<div class="ui-input"><input type="text" class="ui-input__control" id="' + id + '" value="' + util.escapeHtml(value || "") + '" placeholder="' + placeholder + '" data-demo-id="' + id + '"></div>';
  }

  function labeledFieldHtml(label, inputHtml) {
    return (
      '<div class="ui-lib-field ui-lib-field--inline ui-lib-field--label-auto">' +
      '<div class="ui-lib-field__label-row"><span class="ui-lib-field__label">' + label + '</span></div>' +
      '<div class="ui-lib-field__input">' + inputHtml + '</div>' +
      '</div>'
    );
  }

  // 研修セクション用の入力一式（実施日・開始/終了時刻・会場・講師・参加URL）
  function renderTrainingBody(section, input) {
    var urlTargetId = "url-target-" + section.id;
    var dueDateId = "training-due-" + section.id;

    return (
      '<div class="ui-lib-field ui-lib-field--inline">' +
      '<div class="ui-lib-field__label-row"><span class="ui-lib-field__label">実施日</span></div>' +
      '<div class="ui-lib-field__input"><div class="ui-lib-group ui-lib-group--horizontal">' +
      dateInputHtml("event-date-" + section.id, input.eventDate) +
      '<div class="ui-lib-time-range">' +
      timeInputHtml("event-start-" + section.id, input.eventStartTime, "開始時刻") +
      '<span class="ui-lib-time-range__separator">～</span>' +
      timeInputHtml("event-end-" + section.id, input.eventEndTime, "終了時刻") +
      '</div>' +
      '</div></div>' +
      '</div>' +

      '<div class="ui-lib-group ui-lib-group--horizontal">' +
      labeledFieldHtml("会場", textInputHtml("venue-" + section.id, input.venue, "会場名を入力")) +
      labeledFieldHtml("講師", textInputHtml("instructor-" + section.id, input.instructor, "講師名を入力")) +
      '</div>' +

      '<div class="ui-lib-field ui-lib-field--inline">' +
      '<div class="ui-lib-field__label-row"><span class="ui-lib-field__label">参加URL</span></div>' +
      '<div class="ui-lib-field__input">' +
      '<div class="ui-lib-group ui-lib-group--horizontal">' +
      '<label class="ui-lib-checkbox"><input type="checkbox" class="ui-lib-checkbox__input" data-url-toggle data-target="' + urlTargetId + '" ' + (input.enableUrl ? "checked" : "") + '><span class="ui-lib-checkbox__box"></span><span class="ui-lib-checkbox__label">参加URLを設定する</span></label>' +
      '<div class="ui-lib-toggle-target' + (input.enableUrl ? "" : " ui-lib-toggle-target--hidden") + '" id="' + urlTargetId + '">' +
      textInputHtml("url-" + section.id, input.participationUrl, "https://") +
      '</div>' +
      '</div>' +
      '</div>' +
      '</div>' +

      '<div class="ui-lib-field ui-lib-field--inline">' +
      '<div class="ui-lib-field__label-row"><span class="ui-lib-field__label">期日</span></div>' +
      '<div class="ui-lib-field__input">' + dateInputHtml(dueDateId, input.dueDate) + '</div>' +
      '</div>'
    );
  }

  // 動画/テスト/アンケート等（研修以外）は期日のみ
  function renderSimpleBody(section, input) {
    return (
      '<div class="ui-lib-field ui-lib-field--inline">' +
      '<div class="ui-lib-field__label-row"><span class="ui-lib-field__label">期日</span></div>' +
      '<div class="ui-lib-field__input">' + dateInputHtml("due-" + section.id, input.dueDate) + '</div>' +
      '</div>'
    );
  }

  function renderSection(section) {
    var wizard = window.DEMO_DATA.deliveryWizard;
    var input = wizard.step3.sectionInputs[section.id] || {};
    var isTraining = section.type === "研修";
    var tagClass = util.contentTypeTagClass(section.type);
    var bodyHtml = isTraining ? renderTrainingBody(section, input) : renderSimpleBody(section, input);

    return (
      '<div class="ui-lib-section-detail" data-demo-id="step3-section-' + section.id + '">' +
      '<div class="ui-lib-section-detail__meta">' +
      '<span class="ui-lib-tag ui-lib-tag--contents ' + tagClass + '">' + util.escapeHtml(section.type) + '</span>' +
      '<span class="ui-lib-section-detail__title">' + util.escapeHtml(section.name) + '</span>' +
      '</div>' +
      '<div class="ui-lib-section-detail__body">' + bodyHtml + '</div>' +
      '</div>'
    );
  }

  function renderCourseBlock(course) {
    var sections = window.DEMO_DATA.getCourseSections(course.id);
    return (
      '<div class="ui-lib-course-section-detail" data-demo-id="step3-course-' + course.id + '">' +
      '<div class="ui-lib-course-section-detail__header">' +
      '<div class="ui-lib-course-section-detail__thumbnail"><img src="' + courseThumbUrl(course) + '" alt="コースサムネイル"></div>' +
      '<p class="ui-lib-course-section-detail__course-title">' + util.escapeHtml(course.name) + '</p>' +
      '</div>' +
      '<div class="ui-lib-course-section-detail__sections">' + sections.map(renderSection).join("") + '</div>' +
      '</div>'
    );
  }

  function render(container) {
    var wizard = window.DEMO_DATA.deliveryWizard;
    var renderStepper = window.GPMock._deliveryStepper;
    var courses = (wizard.selectedCourseIds || []).map(window.DEMO_DATA.findCourse).filter(Boolean);

    var coursesHtml = courses.length
      ? courses.map(renderCourseBlock).join("")
      : '<div class="ui-lib-empty-state ui-lib-empty-state--center"><div class="ui-lib-empty-state__title">STEP2でコースが選択されていません。</div></div>';

    var html =
      '<h1 class="ui-lib-headline ui-lib-headline--1">配信計画を作成</h1>' +
      renderStepper(3) +
      '<div class="ui-lib-panel" data-demo-id="studyplan-step3-panel">' +
      coursesHtml +
      '<div class="ui-lib-group ui-lib-group--horizontal">' +
      '<button type="button" class="ui-lib-button ui-lib-button--text ui-lib-button--lg" data-nav-route="studyplan-step2" data-demo-id="step3-back"><span class="ui-lib-button__icon ui-lib-icon ui-lib-icon--arrow-back" aria-hidden="true"></span><span class="ui-lib-button__label">前に戻る</span></button>' +
      '<button type="button" class="ui-lib-button ui-lib-button--primary ui-lib-button--lg" data-nav-route="delivery-list" data-demo-id="step3-confirm">確認する</button>' +
      '</div>' +
      '</div>';

    container.innerHTML = html;

    container.querySelectorAll("[data-nav-route]").forEach(function (el) {
      el.addEventListener("click", function () {
        window.GPMock.router.go(el.getAttribute("data-nav-route"));
      });
    });

    // 参加URLの表示/非表示トグル（見た目だけ。値の保存は不要）
    container.querySelectorAll("[data-url-toggle]").forEach(function (checkbox) {
      checkbox.addEventListener("change", function () {
        var target = document.getElementById(checkbox.getAttribute("data-target"));
        if (target) {
          target.classList.toggle("ui-lib-toggle-target--hidden", !checkbox.checked);
        }
      });
    });
  }

  window.GPMock.registerScreen("studyplan-step3", {
    title: "配信計画を作成（Step3）",
    menuKey: "delivery",
    breadcrumb: [
      { title: "教育計画を立てる", route: "delivery-list" },
      { title: "配信計画を作成" }
    ],
    render: render
  });
})();
