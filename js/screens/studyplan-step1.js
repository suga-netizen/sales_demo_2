/*
 * 画面5: 配信計画を作成（STEP1 基本情報）  URL(本番): /Company/StudyPlan/Step1
 * 本番ビュー: Areas/Company/Views/StudyPlan/Step1.cshtml
 */
(function () {
  "use strict";

  var util = window.GPMock.util;

  // 3画面（STEP1〜3）共通のステッパー。activeStep(1-3)より前は完了扱い。
  function renderStepper(activeStep) {
    var labels = ["STEP1 基本情報", "STEP2 コース登録", "STEP3 配信設定"];
    var itemsHtml = labels.map(function (label, index) {
      var stepNumber = index + 1;
      var stateClass = "";
      if (stepNumber < activeStep) stateClass = "is-completed";
      else if (stepNumber === activeStep) stateClass = "is-active";
      return (
        '<li class="ui-lib-stepper__step ' + stateClass + '">' +
        '<span class="ui-lib-stepper__circle">' +
        '<span class="ui-lib-stepper__circle-number">' + stepNumber + '</span>' +
        '<span class="ui-lib-stepper__circle-icon ui-lib-icon ui-lib-icon--check" aria-hidden="true"></span>' +
        '</span>' +
        '<span class="ui-lib-stepper__label">' + label + '</span>' +
        '</li>'
      );
    }).join("");
    return '<div class="ui-lib-stepper-wrapper"><div class="ui-lib-stepper"><ol class="ui-lib-stepper__list">' + itemsHtml + '</ol></div></div>';
  }
  // 他のSTEP画面からも使えるように共有しておく
  window.GPMock._deliveryStepper = renderStepper;

  function render(container) {
    var wizard = window.DEMO_DATA.deliveryWizard;

    var html =
      '<h1 class="ui-lib-headline ui-lib-headline--1">配信計画を作成</h1>' +
      renderStepper(1) +
      '<div class="ui-lib-panel" data-demo-id="studyplan-step1-panel">' +

      '<div class="ui-lib-field">' +
      '<div class="ui-lib-field__label-row"><span class="ui-lib-field__label">配信グループ名</span><span class="ui-lib-field__required">必須</span></div>' +
      '<div class="ui-lib-field__input"><div class="ui-input"><input type="text" class="ui-input__control" id="step1-group-name" data-demo-id="step1-group-name" value="' + util.escapeHtml(wizard.step1.deliveryGroupName) + '" placeholder="配信グループ名を入力"></div></div>' +
      '</div>' +

      '<div class="ui-lib-field">' +
      '<div class="ui-lib-field__label-row"><span class="ui-lib-field__label">配信内容の説明</span></div>' +
      '<p class="ui-lib-field__hint">グループの概要や配信内容を記載してください</p>' +
      '<div class="ui-lib-field__input"><div class="ui-textarea"><textarea class="ui-textarea__control" rows="4" id="step1-description" data-demo-id="step1-description" placeholder="研修の目的、用途などを入力">' + util.escapeHtml(wizard.step1.description) + '</textarea></div></div>' +
      '</div>' +

      '<div class="ui-lib-group ui-lib-group--horizontal">' +
      '<button type="button" class="ui-lib-button ui-lib-button--text ui-lib-button--lg" data-nav-route="delivery-list" data-demo-id="step1-cancel">キャンセル</button>' +
      '<button type="button" class="ui-lib-button ui-lib-button--primary ui-lib-button--lg" data-nav-route="studyplan-step2" data-demo-id="step1-next"><span class="ui-lib-button__label">次に進む</span><span class="ui-lib-button__icon ui-lib-icon ui-lib-icon--arrow-forward" aria-hidden="true"></span></button>' +
      '</div>' +

      '</div>';

    container.innerHTML = html;

    container.querySelectorAll("[data-nav-route]").forEach(function (el) {
      el.addEventListener("click", function () {
        window.GPMock.router.go(el.getAttribute("data-nav-route"));
      });
    });
    // 入力欄は動くだけでよい（保存ロジックは不要）。値の変更はDEMO_DATAへ反映しない。
  }

  window.GPMock.registerScreen("studyplan-step1", {
    title: "配信計画を作成（Step1）",
    menuKey: "delivery",
    breadcrumb: [
      { title: "教育計画を立てる", route: "delivery-list" },
      { title: "配信計画を作成" }
    ],
    render: render
  });
})();
