/*
 * 画面14: ユーザー新規登録  URL(本番): /Company/Master/User/Add
 * 本番ビュー: Areas/Company/Views/Master/User/Add.cshtml を写経。
 *
 * 入力項目は本番と同じ並び:
 *   ユーザーコード / メールアドレス(必須) / 姓(必須) / 名(必須) /
 *   性別 / 生年 / 所属部門(必須) / 入社年月日 / 権限（マスター管理チェック）
 * ラベルは左、入力は右のインラインレイアウト（ui-lib-field--inline）。
 */
(function () {
  "use strict";

  var util = window.GPMock.util;

  function fieldHtml(options) {
    var modifiers = "ui-lib-field ui-lib-field--inline ui-lib-field--label-lg ui-lib-field--label-tight ui-lib-field--input-narrow";
    if (options.required) modifiers += " ui-lib-field--label-required-right";
    if (options.withMeta) modifiers += " ui-lib-field--with-meta";
    return (
      '<div class="' + modifiers + '">' +
      '<div class="ui-lib-field__label-row">' +
      '<label class="ui-lib-field__label">' + util.escapeHtml(options.label) + "</label>" +
      (options.required ? '<span class="ui-lib-field__required">必須</span>' : "") +
      "</div>" +
      '<div class="ui-lib-field__input">' + options.control + "</div>" +
      (options.meta ? '<div class="ui-lib-field__meta">' + options.meta + "</div>" : "") +
      "</div>"
    );
  }

  function textInput(demoId, placeholder) {
    return (
      '<div class="ui-input">' +
      '<input type="text" class="ui-input__control" placeholder="' + util.escapeHtml(placeholder) + '" data-demo-id="' + demoId + '">' +
      "</div>"
    );
  }

  function selectInput(demoId, optionsHtml) {
    return (
      '<div class="ui-lib-select-group"><div class="ui-lib-select">' +
      '<select class="ui-lib-select__control" data-demo-id="' + demoId + '">' +
      '<option value="">選択してください</option>' + optionsHtml +
      "</select>" +
      "</div></div>"
    );
  }

  function render(container) {
    var data = window.DEMO_DATA;

    var deptOptionsHtml = data.departments.map(function (d) {
      return '<option value="' + d.id + '">' + util.escapeHtml(d.name) + "</option>";
    }).join("");
    var genderOptionsHtml = ["男性", "女性", "回答しない"].map(function (g) {
      return '<option value="' + g + '">' + g + "</option>";
    }).join("");
    var birthYearOptionsHtml = "";
    for (var year = 2008; year >= 1960; year--) {
      birthYearOptionsHtml += '<option value="' + year + '">' + year + "年</option>";
    }

    var html =
      '<div class="ui-lib-stack ui-lib-stack--lg ui-lib-user-add">' +
      '<div class="ui-lib-panel__title-row">' +
      '<h1 class="ui-lib-headline ui-lib-headline--1 ui-lib-headline--no-margin">ユーザー新規登録</h1>' +
      "</div>" +

      '<section class="ui-lib-panel ui-lib-panel--wide-gap" data-demo-id="user-add-panel">' +
      '<div class="ui-lib-stack ui-lib-stack--md">' +

      fieldHtml({
        label: "ユーザーコード",
        control: textInput("user-add-code", "例）101"),
        withMeta: true,
        meta: '<p class="ui-lib-field__hint">半角英数字で入力してください</p>'
      }) +
      fieldHtml({ label: "メールアドレス", required: true, control: textInput("user-add-email", "例）taro.yamada@xxx.co.jp") }) +
      fieldHtml({ label: "姓", required: true, control: textInput("user-add-lastname", "例）山田") }) +
      fieldHtml({ label: "名", required: true, control: textInput("user-add-firstname", "例）太郎") }) +
      fieldHtml({ label: "性別", control: selectInput("user-add-gender", genderOptionsHtml) }) +
      fieldHtml({ label: "生年", control: selectInput("user-add-birthyear", birthYearOptionsHtml) }) +
      fieldHtml({ label: "所属部門", required: true, control: selectInput("user-add-dept", deptOptionsHtml) }) +
      fieldHtml({
        label: "入社年月日",
        control:
          '<div class="ui-lib-date-input">' +
          '<input type="text" class="ui-lib-date-input__control" placeholder="日付を入力" inputmode="numeric" autocomplete="off" data-demo-id="user-add-joined">' +
          '<button type="button" class="ui-lib-date-input__icon" aria-label="入社年月日を選択"><span class="ui-lib-icon ui-lib-icon--calendar-month" aria-hidden="true"></span></button>' +
          "</div>"
      }) +

      '<div class="ui-lib-field ui-lib-field--inline ui-lib-field--label-lg ui-lib-field--align-center">' +
      '<div class="ui-lib-field__label-row"><span class="ui-lib-field__label">権限</span></div>' +
      '<div class="ui-lib-field__input">' +
      '<label class="ui-lib-checkbox"><input type="checkbox" class="ui-lib-checkbox__input" data-demo-id="user-add-master"><span class="ui-lib-checkbox__box"></span><span class="ui-lib-checkbox__label">マスター管理</span></label>' +
      "</div>" +
      "</div>" +

      "</div>" +
      "</section>" +

      '<div class="ui-lib-group ui-lib-group--horizontal">' +
      '<button type="button" class="ui-lib-button ui-lib-button--text ui-lib-button--lg" data-demo-id="user-add-back"><span class="ui-lib-button__label">戻る</span></button>' +
      '<button type="button" class="ui-lib-button ui-lib-button--primary ui-lib-button--lg" data-demo-id="user-add-submit"><span class="ui-lib-button__label">登録する</span></button>' +
      "</div>" +
      "</div>";

    container.innerHTML = html;

    function backToList() {
      window.GPMock.router.go("user-list");
    }
    container.querySelector('[data-demo-id="user-add-back"]').addEventListener("click", backToList);
    // 登録するを押すと、本番同様ユーザー一覧に戻る（このデモでは保存はしない）
    container.querySelector('[data-demo-id="user-add-submit"]').addEventListener("click", backToList);
  }

  window.GPMock.registerScreen("user-add", {
    title: "ユーザー新規登録",
    menuKey: "master-user",
    breadcrumb: [
      { title: "ユーザー一覧", route: "user-list" },
      { title: "ユーザー新規登録" }
    ],
    render: render
  });
})();
