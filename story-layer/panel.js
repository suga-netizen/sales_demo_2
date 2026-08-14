/*
 * GrowthPoint 商談デモ ストーリーレイヤー - 説明パネル
 * 画面右側に固定表示する。営業と顧客が「一緒に見る」パネルという位置づけ
 * （営業だけのカンペではない）。dontのような営業専用の指示は一切含まない。
 */
(function () {
  "use strict";

  var util = window.GPMock.util;
  var panelEl = null;
  var callbacks = {};
  var minimized = false;

  function esc(s) {
    return util ? util.escapeHtml(s) : String(s || "");
  }

  function ensureEl() {
    if (panelEl) return;
    panelEl = document.createElement("div");
    panelEl.id = "story-panel";
    panelEl.innerHTML =
      '<div id="story-panel-header">' +
      '  <div id="story-panel-progress">' +
      '    <span id="story-panel-act"></span>' +
      '    <span id="story-panel-step-count"></span>' +
      "  </div>" +
      '  <button type="button" id="story-panel-minimize" title="パネルを小さくする" aria-label="パネルを小さくする">‹</button>' +
      "</div>" +
      '<div id="story-panel-body"></div>' +
      '<div id="story-panel-footer">' +
      '  <button type="button" id="story-panel-note-btn">📝 持ち帰りメモ</button>' +
      '  <div id="story-panel-nav">' +
      '    <button type="button" id="story-panel-prev">← 戻る</button>' +
      '    <button type="button" id="story-panel-next">次へ →</button>' +
      "  </div>" +
      '  <button type="button" id="story-panel-restart">中断して最初に戻る</button>' +
      "</div>" +
      '<div id="story-note-modal">' +
      '  <div id="story-note-modal-box">' +
      '    <p id="story-note-modal-title">持ち帰りメモ</p>' +
      '    <p id="story-note-modal-hint">台本にない質問が出たときの自由記述です。最後の画面でまとめて確認できます。</p>' +
      '    <textarea id="story-note-modal-input" rows="4" placeholder="例）来期は研修予算が倍増予定とのこと"></textarea>' +
      '    <div id="story-note-modal-actions">' +
      '      <button type="button" id="story-note-modal-cancel">閉じる</button>' +
      '      <button type="button" id="story-note-modal-save">保存する</button>' +
      "    </div>" +
      "  </div>" +
      "</div>";
    document.body.appendChild(panelEl);

    panelEl.querySelector("#story-panel-minimize").addEventListener("click", toggleMinimize);
    panelEl.querySelector("#story-panel-prev").addEventListener("click", function () {
      if (callbacks.onPrev) callbacks.onPrev();
    });
    panelEl.querySelector("#story-panel-next").addEventListener("click", function () {
      if (callbacks.onNext) callbacks.onNext();
    });
    panelEl.querySelector("#story-panel-restart").addEventListener("click", function () {
      if (window.confirm("進行中の内容をリセットして最初の画面に戻ります。よろしいですか？")) {
        if (callbacks.onRestart) callbacks.onRestart();
      }
    });

    var noteModal = panelEl.querySelector("#story-note-modal");
    var noteInput = panelEl.querySelector("#story-note-modal-input");
    panelEl.querySelector("#story-panel-note-btn").addEventListener("click", function () {
      noteModal.classList.add("is-open");
      noteInput.value = "";
      noteInput.focus();
    });
    panelEl.querySelector("#story-note-modal-cancel").addEventListener("click", function () {
      noteModal.classList.remove("is-open");
    });
    panelEl.querySelector("#story-note-modal-save").addEventListener("click", function () {
      if (callbacks.onAddNote) callbacks.onAddNote(noteInput.value);
      noteModal.classList.remove("is-open");
    });
  }

  function toggleMinimize() {
    minimized = !minimized;
    panelEl.classList.toggle("story-panel--minimized", minimized);
    document.body.classList.toggle("story-panel-minimized", minimized);
    panelEl.querySelector("#story-panel-minimize").textContent = minimized ? "›" : "‹";
    window.GPSpotlight && window.GPSpotlight.reposition();
  }

  function init(cb) {
    callbacks = cb || {};
    ensureEl();
  }

  function bulletsHtml(bullets) {
    if (!bullets || !bullets.length) return "";
    return (
      '<ul class="story-panel-bullets">' +
      bullets.map(function (b) { return "<li>" + esc(b) + "</li>"; }).join("") +
      "</ul>"
    );
  }

  // 「GrowthPointの言葉」コーナー。
  // step.terms に書かれた用語だけを、glossary.js の定義から引いて表示する。
  // 定義が見つからない用語は黙って飛ばす（台本のtypoでパネルが壊れないように）。
  function termsHtml(terms) {
    if (!terms || !terms.length) return "";
    var dict = window.STORY_GLOSSARY || {};
    var items = terms
      .filter(function (term) { return !!dict[term]; })
      .map(function (term) {
        return (
          '<div class="story-panel-term">' +
          '<p class="story-panel-term-word">' + esc(term) + "</p>" +
          '<p class="story-panel-term-desc">' + esc(dict[term]) + "</p>" +
          "</div>"
        );
      });
    if (!items.length) return "";
    return (
      '<div class="story-panel-terms">' +
      '<p class="story-panel-terms-heading">📘 GrowthPointの言葉</p>' +
      items.join("") +
      "</div>"
    );
  }

  function faqHtml(faq) {
    if (!faq || !faq.length) return "";
    return (
      '<div class="story-panel-faq">' +
      '<p class="story-panel-faq-heading">❓ よくいただくご質問</p>' +
      faq
        .map(function (item) {
          return (
            '<div class="story-panel-faq-item">' +
            '<p class="story-panel-faq-q">Q. ' + esc(item.q) + "</p>" +
            '<p class="story-panel-faq-a">A. ' + esc(item.a) + "</p>" +
            "</div>"
          );
        })
        .join("") +
      "</div>"
    );
  }

  function render(step, meta) {
    ensureEl();
    panelEl.querySelector("#story-panel-act").textContent = meta.actLabel;
    panelEl.querySelector("#story-panel-step-count").textContent = "ステップ " + meta.index + " / " + meta.total;

    if (meta.isClosing) {
      panelEl.querySelector("#story-panel-body").innerHTML =
        '<div class="story-panel-block story-panel-block--seeing">' +
        '<p class="story-panel-block-title">最後のご案内を表示中</p>' +
        '<p class="story-panel-block-text">左側の画面でヒアリング回答の確認・コピーができます。前のステップに戻る場合は「戻る」を押してください。</p>' +
        "</div>";
      panelEl.querySelector("#story-panel-prev").disabled = false;
      var nextBtnC = panelEl.querySelector("#story-panel-next");
      nextBtnC.textContent = "ご案内は以上です";
      nextBtnC.disabled = true;
      return;
    }

    var bodyHtml = "";

    if (step.seeing) {
      bodyHtml +=
        '<div class="story-panel-block story-panel-block--seeing">' +
        '<p class="story-panel-block-title">今ご覧いただいている画面</p>' +
        '<p class="story-panel-block-text">' + esc(step.seeing) + "</p>" +
        "</div>";
    }

    if (step.bullets && step.bullets.length) {
      bodyHtml +=
        '<div class="story-panel-block story-panel-block--bullets">' +
        '<p class="story-panel-block-title">' + (step.bulletsTitle ? esc(step.bulletsTitle) : "この画面でできること") + "</p>" +
        bulletsHtml(step.bullets) +
        "</div>";
    }

    bodyHtml += termsHtml(step.terms);

    if (step.ask) {
      var savedAnswer = window.GPStoryState.getAnswer(step.id);
      bodyHtml +=
        '<div class="story-panel-block story-panel-block--ask">' +
        '<p class="story-panel-block-title">💬 お伺いしたいこと</p>' +
        '<p class="story-panel-block-text">' + esc(step.ask) + "</p>" +
        '<textarea class="story-panel-answer-input" id="story-answer-' + esc(step.id) + '" rows="2" placeholder="回答をメモ...">' + esc(savedAnswer) + "</textarea>" +
        "</div>";
    }

    if (step.faq && step.faq.length) {
      bodyHtml += faqHtml(step.faq);
    }

    panelEl.querySelector("#story-panel-body").innerHTML = bodyHtml;

    if (step.ask) {
      var inputEl = panelEl.querySelector("#story-answer-" + cssEscape(step.id));
      if (inputEl) {
        inputEl.addEventListener("input", function () {
          window.GPStoryState.setAnswer(step.id, inputEl.value);
        });
      }
    }

    var prevBtn = panelEl.querySelector("#story-panel-prev");
    prevBtn.disabled = !!meta.isFirst;
    var nextBtn = panelEl.querySelector("#story-panel-next");
    nextBtn.disabled = false;
    nextBtn.textContent = meta.isLast ? "次のステップへ →" : "次へ →";
  }

  function cssEscape(s) {
    return String(s).replace(/[^a-zA-Z0-9_-]/g, "\\$&");
  }

  window.GPStoryPanel = {
    init: init,
    render: render,
    getEl: function () {
      ensureEl();
      return panelEl;
    }
  };
})();
