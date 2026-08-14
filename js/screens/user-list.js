/*
 * 画面12: ユーザー一覧  URL(本番): /Company/Master/User/List
 * 本番ビュー: Areas/Company/Views/Master/User/List.cshtml を写経。
 *
 * 本番の構成:
 *   見出し「ユーザー一覧」
 *   検索パネル（ユーザー名 / 部門 / ステータス / クリア・表示）
 *   ツールバー「N 件のユーザーが見つかりました」＋
 *     「一括登録・変更（Excel）」メニュー（アップロード（追加・更新）／一覧ダウンロード）
 *     「ユーザー新規登録」
 *   （取込エラーがあれば、ここにエラー行番号付きのアラートが出る）
 *   一覧テーブル（アバター/ユーザー名＋メール/ユーザーコード/所属部門/責任部門/権限/詳細）
 *   ページネーション
 *   Excel取込の確認モーダル（選択ファイル名 → 取込する）
 *
 * デモの都合:
 *   ブラウザのファイル選択ダイアログは商談中に開くと進行が止まるため、
 *   「アップロード（追加・更新）」を押した時点で、あらかじめ用意した
 *   ファイル名を選んだことにして確認モーダルを開く。
 *   1回目の取込はエラー（本番同様、1件でもエラーがあると全件取り込まれない）、
 *   2回目は修正済みファイルとして成功する、という流れを再現している。
 */
(function () {
  "use strict";

  var util = window.GPMock.util;
  var PAGE_SIZE = 10;

  // メニューの外側をクリックしたら閉じる。render() のたびに登録すると
  // リスナーが増え続けるため、このファイルの読み込み時に1度だけ登録する。
  // 解説パネル（story-layer）の中のクリックでは閉じない。商談中に
  // 「メニューを開いた状態を見せながら次へ進む」ことができなくなるため。
  document.addEventListener("click", function (e) {
    if (e.target.closest && (e.target.closest(".ui-lib-action-menu") || e.target.closest("#story-panel"))) return;
    var panels = document.querySelectorAll(".ui-lib-action-menu__panel--open");
    for (var i = 0; i < panels.length; i++) {
      panels[i].classList.remove("ui-lib-action-menu__panel--open");
    }
  });

  function avatarCellHtml(user) {
    return (
      '<div class="ui-lib-user-cell">' +
      '<div class="ui-lib-user-cell__avatar ui-lib-user-cell__avatar--initial">' +
      '<span class="ui-lib-user-cell__initial">' + util.escapeHtml(util.avatarInitial(user.name)) + "</span>" +
      "</div>" +
      "</div>"
    );
  }

  function render(container) {
    var data = window.DEMO_DATA;
    // この画面を開いている間だけの状態（画面を離れるとリセットされる）
    var importedUsers = [];
    var importAttempt = 0; // 0=未取込, 1=エラーで弾かれた, 2=取込成功
    var filters = { userName: "", departmentId: "" };
    var page = 1;

    var deptOptionsHtml = data.departments.map(function (d) {
      return '<option value="' + d.id + '">' + util.escapeHtml(d.name) + "</option>";
    }).join("");

    var html =
      '<div class="ui-lib-stack ui-lib-stack--lg">' +

      '<div class="ui-lib-stack ui-lib-stack--sm">' +
      '<div class="ui-lib-panel__title-row">' +
      '<h1 class="ui-lib-headline ui-lib-headline--1 ui-lib-headline--no-margin">ユーザー一覧</h1>' +
      "</div>" +
      "</div>" +

      // ---------------- 検索条件 ----------------
      '<section class="ui-lib-panel ui-lib-panel--wide-gap" data-demo-id="user-list-search-panel">' +
      '<div class="ui-lib-stack ui-lib-stack--md">' +
      '<div class="ui-lib-toolbar"><div class="ui-lib-toolbar__filters">' +

      '<div class="ui-lib-toolbar__item ui-lib-toolbar__item--horizontal ui-lib-toolbar__item--field">' +
      '<label class="ui-lib-toolbar__label">ユーザー名</label>' +
      '<div class="ui-lib-toolbar__control"><div class="ui-input">' +
      '<input type="text" class="ui-input__control" maxlength="60" placeholder="ユーザー名を入力" data-demo-id="user-list-search-name">' +
      "</div></div>" +
      "</div>" +

      '<div class="ui-lib-toolbar__item ui-lib-toolbar__item--horizontal ui-lib-toolbar__item--grow">' +
      '<label class="ui-lib-toolbar__label">部門</label>' +
      '<div class="ui-lib-toolbar__control"><div class="ui-lib-multi-select"><div class="ui-lib-select-group"><div class="ui-lib-select">' +
      // 本番は複数選択（Choices.js）だが、このモックは外部ライブラリを使わないため単一選択で代用する
      '<select class="ui-lib-select__control" data-demo-id="user-list-search-dept">' +
      '<option value="">選択してください（複数選択可）</option>' + deptOptionsHtml +
      "</select>" +
      "</div></div></div></div>" +
      "</div>" +

      '<div class="ui-lib-toolbar__item ui-lib-toolbar__item--horizontal ui-lib-toolbar__item--field">' +
      '<span class="ui-lib-toolbar__label">ステータス</span>' +
      '<div class="ui-lib-toolbar__control">' +
      '<div class="ui-lib-toolbar__item ui-lib-toolbar__item--inline">' +
      '<label class="ui-lib-checkbox"><input type="checkbox" class="ui-lib-checkbox__input" checked><span class="ui-lib-checkbox__box"></span><span class="ui-lib-checkbox__label">有効</span></label>' +
      '<label class="ui-lib-checkbox"><input type="checkbox" class="ui-lib-checkbox__input"><span class="ui-lib-checkbox__box"></span><span class="ui-lib-checkbox__label">無効</span></label>' +
      "</div>" +
      "</div>" +
      "</div>" +

      '<div class="ui-lib-toolbar__item ui-lib-toolbar__item--inline ui-lib-toolbar__item--push-right">' +
      '<button type="button" class="ui-lib-button ui-lib-button--text ui-lib-button--sm" data-demo-id="user-list-clear"><span class="ui-lib-button__label">クリア</span></button>' +
      '<button type="button" class="ui-lib-button ui-lib-button--primary ui-lib-button--sm" data-demo-id="user-list-search">' +
      '<span class="ui-lib-button__icon ui-lib-icon ui-lib-icon--filter-list" aria-hidden="true"></span>' +
      '<span class="ui-lib-button__label">表示</span>' +
      "</button>" +
      "</div>" +

      "</div></div>" +
      "</div>" +
      "</section>" +

      // ---------------- 件数・操作 ----------------
      '<div class="ui-lib-stack ui-lib-stack--md">' +
      '<div class="ui-lib-toolbar"><div class="ui-lib-toolbar__filters">' +
      '<p class="ui-lib-headline ui-lib-headline--3 ui-lib-headline--no-margin" data-demo-id="user-list-count">0 件のユーザーが見つかりました</p>' +
      '<div class="ui-lib-toolbar__item ui-lib-toolbar__item--inline ui-lib-toolbar__item--push-right">' +

      '<div class="ui-lib-action-menu" data-demo-id="user-list-import-menu">' +
      '<button type="button" class="ui-lib-button ui-lib-button--secondary ui-lib-button--sm" data-demo-id="user-list-import-toggle" aria-haspopup="true">' +
      '<span class="ui-lib-button__icon ui-lib-icon ui-lib-icon--data-table" aria-hidden="true"></span>' +
      '<span class="ui-lib-button__label">一括登録・変更（Excel）</span>' +
      "</button>" +
      '<div class="ui-lib-action-menu__panel" role="menu" data-demo-id="user-list-import-panel">' +
      '<button type="button" class="ui-lib-action-menu__item" role="menuitem" data-demo-id="user-list-import-upload">アップロード（追加・更新）</button>' +
      '<button type="button" class="ui-lib-action-menu__item" role="menuitem" data-demo-id="user-list-import-export">一覧ダウンロード</button>' +
      "</div>" +
      "</div>" +

      '<button type="button" class="ui-lib-button ui-lib-button--primary ui-lib-button--sm" data-demo-id="user-list-add">' +
      '<span class="ui-lib-button__icon ui-lib-icon ui-lib-icon--person-add" aria-hidden="true"></span>' +
      '<span class="ui-lib-button__label">ユーザー新規登録</span>' +
      "</button>" +

      "</div>" +
      "</div></div>" +

      // 取込結果（エラー／成功）はここに出る
      '<div data-demo-id="user-list-import-result"></div>' +

      '<section class="ui-lib-panel ui-lib-panel--wide-gap">' +
      '<div class="ui-lib-table-wrapper ui-lib-table-wrapper--no-max-height">' +
      '<table class="ui-lib-table ui-lib-table--user-list">' +
      "<thead><tr class=\"ui-lib-table__head-row\">" +
      '<th class="ui-lib-table__head-cell"><span class="ui-lib-table__head-label"></span></th>' +
      '<th class="ui-lib-table__head-cell ui-lib-table__head-cell--left ui-lib-table__head-cell--sortable ui-lib-table__head-cell--sort-asc">' +
      '<a class="ui-lib-table__sort-button"><span class="ui-lib-table__head-label">ユーザー名</span><span class="ui-lib-icon ui-lib-icon--keyboard-arrow-down ui-lib-table__sort-icon" aria-hidden="true"></span></a>' +
      "</th>" +
      '<th class="ui-lib-table__head-cell ui-lib-table__head-cell--sortable">' +
      '<a class="ui-lib-table__sort-button"><span class="ui-lib-table__head-label">ユーザーコード</span><span class="ui-lib-icon ui-lib-icon--keyboard-arrow-down ui-lib-table__sort-icon" aria-hidden="true"></span></a>' +
      "</th>" +
      '<th class="ui-lib-table__head-cell ui-lib-table__head-cell--left"><span class="ui-lib-table__head-label">所属部門</span></th>' +
      '<th class="ui-lib-table__head-cell ui-lib-table__head-cell--left"><span class="ui-lib-table__head-label">責任部門</span></th>' +
      '<th class="ui-lib-table__head-cell"><span class="ui-lib-table__head-label">権限</span></th>' +
      '<th class="ui-lib-table__head-cell ui-lib-table__head-cell--actions"><span class="ui-lib-table__head-label"></span></th>' +
      "</tr></thead>" +
      '<tbody data-demo-id="user-list-body"></tbody>' +
      "</table>" +
      "</div>" +
      '<div class="ui-lib-pagination" data-demo-id="user-list-pagination">' +
      '<div class="ui-lib-pagination__summary" data-demo-id="user-list-pagination-summary"></div>' +
      '<button type="button" class="ui-lib-pagination__button" data-demo-id="user-list-page-first" aria-label="最初のページへ"><span class="ui-lib-icon ui-lib-icon--keyboard-double-arrow-left" aria-hidden="true"></span></button>' +
      '<button type="button" class="ui-lib-pagination__button" data-demo-id="user-list-page-prev" aria-label="前のページへ"><span class="ui-lib-icon ui-lib-icon--chevron-left" aria-hidden="true"></span></button>' +
      '<button type="button" class="ui-lib-pagination__button" data-demo-id="user-list-page-next" aria-label="次のページへ"><span class="ui-lib-icon ui-lib-icon--keyboard-arrow-right" aria-hidden="true"></span></button>' +
      '<button type="button" class="ui-lib-pagination__button" data-demo-id="user-list-page-last" aria-label="最後のページへ"><span class="ui-lib-icon ui-lib-icon--keyboard-double-arrow-right" aria-hidden="true"></span></button>' +
      '<div class="ui-lib-pagination__page-size">' +
      '<div class="ui-lib-pagination__page-size-select"><div class="ui-lib-select-group"><div class="ui-lib-select ui-lib-select--sm">' +
      '<select class="ui-lib-select__control"><option>10</option><option>20</option><option>50</option></select>' +
      "</div></div></div>" +
      '<span class="ui-lib-pagination__page-size-label">件表示</span>' +
      "</div>" +
      "</div>" +
      "</section>" +
      "</div>" +
      "</div>" +

      // ---------------- Excel取込の確認モーダル ----------------
      '<div class="ui-lib-modal" data-demo-id="user-import-confirm-modal">' +
      '<div class="ui-lib-modal__backdrop" data-demo-id="user-import-backdrop"></div>' +
      '<div class="ui-lib-modal__dialog" role="dialog" aria-modal="true">' +
      '<div class="ui-lib-modal__content">' +
      '<div class="ui-lib-stack ui-lib-stack--md">' +
      '<div class="ui-lib-modal__header">' +
      '<h2 class="ui-lib-headline ui-lib-headline--section ui-lib-headline--no-margin ui-lib-modal__title">Excel取込の確認</h2>' +
      "</div>" +
      "<p>このファイルの内容でユーザー取込しますか？</p>" +
      '<div class="ui-lib-panel ui-lib-panel--flat">' +
      '<div class="ui-lib-field-view ui-lib-field-view--inline ui-lib-field-view--label-auto">' +
      '<div class="ui-lib-field-view__label">選択ファイル</div>' +
      '<div class="ui-lib-field-view__value" data-demo-id="user-import-file-name">-</div>' +
      "</div>" +
      "</div>" +
      '<div class="ui-lib-group ui-lib-group--horizontal ui-lib-group--center">' +
      '<button type="button" class="ui-lib-button ui-lib-button--text ui-lib-button--lg" data-demo-id="user-import-cancel"><span class="ui-lib-button__label">戻る</span></button>' +
      '<button type="button" class="ui-lib-button ui-lib-button--primary ui-lib-button--lg" data-demo-id="user-import-confirm"><span class="ui-lib-button__label">取込する</span></button>' +
      "</div>" +
      "</div>" +
      "</div>" +
      "</div>" +
      "</div>";

    container.innerHTML = html;

    var tbody = container.querySelector('[data-demo-id="user-list-body"]');
    var countEl = container.querySelector('[data-demo-id="user-list-count"]');
    var resultEl = container.querySelector('[data-demo-id="user-list-import-result"]');
    var summaryEl = container.querySelector('[data-demo-id="user-list-pagination-summary"]');
    var importPanel = container.querySelector('[data-demo-id="user-list-import-panel"]');
    var importModal = container.querySelector('[data-demo-id="user-import-confirm-modal"]');

    function getRows() {
      return importedUsers.concat(data.userAdminList).filter(function (u) {
        if (filters.userName && u.name.indexOf(filters.userName) === -1) return false;
        if (filters.departmentId && u.departmentId !== Number(filters.departmentId)) return false;
        return true;
      });
    }

    function roleCellHtml(user) {
      if (!user.isMaster) return "-";
      return (
        '<span class="ui-lib-tag ui-lib-tag--user-role ui-lib-tag--user-role-master">' +
        '<span class="ui-lib-tag__icon"><span class="ui-lib-icon ui-lib-icon--starsmini" aria-hidden="true"></span></span>' +
        '<span class="ui-lib-tag__label">マスター管理者</span>' +
        "</span>"
      );
    }

    function renderTable() {
      var rows = getRows();
      var totalCount = rows.length;
      var totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));
      if (page > totalPages) page = totalPages;
      var from = totalCount === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;
      var to = Math.min(page * PAGE_SIZE, totalCount);
      var pageRows = rows.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

      countEl.textContent = totalCount + " 件のユーザーが見つかりました";
      summaryEl.textContent = from + "-" + to + " / " + totalCount;
      container.querySelector('[data-demo-id="user-list-page-first"]').disabled = page <= 1;
      container.querySelector('[data-demo-id="user-list-page-prev"]').disabled = page <= 1;
      container.querySelector('[data-demo-id="user-list-page-next"]').disabled = page >= totalPages;
      container.querySelector('[data-demo-id="user-list-page-last"]').disabled = page >= totalPages;

      if (!pageRows.length) {
        tbody.innerHTML = '<tr class="ui-lib-table__row"><td colspan="7" class="ui-lib-table__cell">データが存在しません。</td></tr>';
        return;
      }

      tbody.innerHTML = pageRows.map(function (u) {
        return (
          '<tr class="ui-lib-table__row">' +
          '<td class="ui-lib-table__cell">' + avatarCellHtml(u) + "</td>" +
          '<td class="ui-lib-table__cell ui-lib-table__cell--left">' +
          '<div class="ui-lib-table__user-meta">' +
          '<div class="ui-lib-table__user-name-row">' +
          '<div class="ui-lib-table__user-name">' + util.escapeHtml(u.name) + "</div>" +
          (u.isInactive ? '<span class="ui-lib-tag ui-lib-tag--user-status ui-lib-tag--user-status-inactive"><span class="ui-lib-tag__label">' + util.escapeHtml(u.statusName) + "</span></span>" : "") +
          "</div>" +
          '<div class="ui-lib-table__user-email">' + util.escapeHtml(u.email) + "</div>" +
          "</div>" +
          "</td>" +
          '<td class="ui-lib-table__cell">' + util.escapeHtml(u.userCode) + "</td>" +
          '<td class="ui-lib-table__cell ui-lib-table__cell--left">' + util.escapeHtml(u.departmentName || "-") + "</td>" +
          '<td class="ui-lib-table__cell ui-lib-table__cell--left">' +
          (u.headDeptNames.length
            ? '<div class="ui-lib-stack ui-lib-stack--sm">' + u.headDeptNames.map(function (n) { return "<span>" + util.escapeHtml(n) + "</span>"; }).join("") + "</div>"
            : "<span>-</span>") +
          "</td>" +
          '<td class="ui-lib-table__cell">' + roleCellHtml(u) + "</td>" +
          '<td class="ui-lib-table__cell ui-lib-table__cell--actions">' +
          '<button type="button" class="ui-lib-button ui-lib-button--text-primary ui-lib-button--mini"><span class="ui-lib-button__label">詳細</span></button>' +
          "</td>" +
          "</tr>"
        );
      }).join("");
    }

    // 本番の ViewBag.ErrorMessages 相当のアラート
    function renderImportErrors() {
      var errors = data.userImport.errors;
      resultEl.innerHTML =
        '<div class="ui-lib-alert" role="alert" data-demo-id="user-list-import-error">' +
        '<div class="ui-lib-alert__icon"><span class="ui-lib-icon ui-lib-icon--error" aria-hidden="true"></span></div>' +
        '<div class="ui-lib-alert__content">' +
        '<p class="ui-lib-alert__title">取込されたデータにエラーが含まれているため、ユーザー取込できませんでした。</p>' +
        '<ul class="ui-lib-alert__list">' +
        "<li>エラーを修正し、再度取込してください。</li>" +
        errors.map(function (e) {
          return "<li>" + e.rowNumber + " 行目: " + util.escapeHtml(e.messages.join(" / ")) + "</li>";
        }).join("") +
        "</ul>" +
        "</div>" +
        "</div>";
    }

    function renderImportSuccess(count) {
      resultEl.innerHTML =
        '<div class="ui-lib-alert ui-lib-alert--success" role="status" data-demo-id="user-list-import-success">' +
        '<div class="ui-lib-alert__icon"><span class="ui-lib-icon ui-lib-icon--check-circle" aria-hidden="true"></span></div>' +
        '<div class="ui-lib-alert__content">' +
        '<p class="ui-lib-alert__title">' + count + " 件のユーザーを取り込みました。</p>" +
        '<p class="ui-lib-alert__description">取り込んだユーザーは、そのまま配信の対象者として選べます。</p>' +
        "</div>" +
        "</div>";
    }

    // --- Excel取込メニュー
    container.querySelector('[data-demo-id="user-list-import-toggle"]').addEventListener("click", function () {
      importPanel.classList.toggle("ui-lib-action-menu__panel--open");
    });

    function openImportModal() {
      importPanel.classList.remove("ui-lib-action-menu__panel--open");
      container.querySelector('[data-demo-id="user-import-file-name"]').textContent = data.userImport.fileName;
      importModal.classList.add("is-open");
    }
    function closeImportModal() {
      importModal.classList.remove("is-open");
    }

    container.querySelector('[data-demo-id="user-list-import-upload"]').addEventListener("click", openImportModal);
    container.querySelector('[data-demo-id="user-import-backdrop"]').addEventListener("click", closeImportModal);
    container.querySelector('[data-demo-id="user-import-cancel"]').addEventListener("click", closeImportModal);

    container.querySelector('[data-demo-id="user-import-confirm"]').addEventListener("click", function () {
      closeImportModal();
      if (importAttempt === 0) {
        // 1回目: エラーがあるため1件も取り込まれない（本番と同じ挙動）
        importAttempt = 1;
        renderImportErrors();
      } else if (importAttempt === 1) {
        // 2回目: Excelを直して取り込み直したという想定
        importAttempt = 2;
        importedUsers = data.userImport.users.slice();
        page = 1;
        renderTable();
        renderImportSuccess(importedUsers.length);
      }
      window.scrollTo(0, 0);
    });

    // --- 検索
    container.querySelector('[data-demo-id="user-list-search"]').addEventListener("click", function () {
      filters.userName = container.querySelector('[data-demo-id="user-list-search-name"]').value;
      filters.departmentId = container.querySelector('[data-demo-id="user-list-search-dept"]').value;
      page = 1;
      renderTable();
    });
    container.querySelector('[data-demo-id="user-list-clear"]').addEventListener("click", function () {
      container.querySelector('[data-demo-id="user-list-search-name"]').value = "";
      container.querySelector('[data-demo-id="user-list-search-dept"]').value = "";
      filters = { userName: "", departmentId: "" };
      page = 1;
      renderTable();
    });

    // --- ページ送り
    function goPage(next) {
      page = next;
      renderTable();
    }
    container.querySelector('[data-demo-id="user-list-page-first"]').addEventListener("click", function () { goPage(1); });
    container.querySelector('[data-demo-id="user-list-page-prev"]').addEventListener("click", function () { goPage(Math.max(1, page - 1)); });
    container.querySelector('[data-demo-id="user-list-page-next"]').addEventListener("click", function () { goPage(page + 1); });
    container.querySelector('[data-demo-id="user-list-page-last"]').addEventListener("click", function () {
      goPage(Math.ceil(getRows().length / PAGE_SIZE));
    });

    // --- ユーザー新規登録へ
    container.querySelector('[data-demo-id="user-list-add"]').addEventListener("click", function () {
      window.GPMock.router.go("user-add");
    });
    // 一覧ダウンロードはデモのため実ファイルを出さない（押しても何も起きない）

    renderTable();
  }

  window.GPMock.registerScreen("user-list", {
    title: "ユーザー一覧",
    menuKey: "master-user",
    breadcrumb: [{ title: "ユーザー一覧" }],
    render: render
  });
})();
