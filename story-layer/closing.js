/*
 * GrowthPoint 商談デモ ストーリーレイヤー - クロージング画面
 * GPの12画面のどれでもない、story-layer専用の画面。
 * ヒアリング回答一覧＋コピー機能＋CS予約導線（ダミー）を表示する。
 */
(function () {
  "use strict";

  var util = window.GPMock.util;
  var overlayEl = null;

  function esc(s) {
    return util ? util.escapeHtml(s) : String(s || "");
  }

  function ensureEl() {
    if (overlayEl) return;
    overlayEl = document.createElement("div");
    overlayEl.id = "story-closing-overlay";
    document.body.appendChild(overlayEl);
  }

  function showToast(message) {
    var existing = document.querySelectorAll(".story-toast");
    existing.forEach(function (t) {
      t.remove();
    });
    var toast = document.createElement("div");
    toast.className = "story-toast";
    toast.textContent = message;
    document.body.appendChild(toast);
    window.setTimeout(function () {
      toast.classList.add("story-toast--visible");
    }, 10);
    window.setTimeout(function () {
      toast.classList.remove("story-toast--visible");
      window.setTimeout(function () {
        toast.remove();
      }, 300);
    }, 2600);
  }

  function copyToClipboard(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(
        function () {
          showToast("コピーしました。");
        },
        function () {
          legacyCopy(text);
        }
      );
    } else {
      legacyCopy(text);
    }
  }

  // navigator.clipboard が使えない環境（file://等）向けフォールバック
  function legacyCopy(text) {
    var ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    var ok = false;
    try {
      ok = document.execCommand("copy");
    } catch (e) {
      ok = false;
    }
    document.body.removeChild(ta);
    showToast(ok ? "コピーしました。" : "コピーに失敗しました。テキストを選択して手動でコピーしてください。");
  }

  function buildSummaryText(closingStep) {
    var state = window.GPStoryState.get();
    var steps = window.STORY_SCRIPT.steps;
    var lines = [];
    lines.push("=== GrowthPoint 商談デモ ヒアリングメモ ===");
    lines.push("");

    steps.forEach(function (step) {
      if (step.ask) {
        var answer = state.answers[step.id];
        lines.push("Q. " + step.ask);
        lines.push("A. " + (answer && answer.trim() ? answer.trim() : "（未記入）"));
        lines.push("");
      }
    });

    if (closingStep && closingStep.closingQuestions) {
      lines.push("--- クロージング確認事項 ---");
      closingStep.closingQuestions.forEach(function (q) {
        var answer = state.answers[q.id];
        lines.push("Q. " + q.label);
        lines.push("A. " + (answer && answer.trim() ? answer.trim() : "（未記入）"));
        lines.push("");
      });
    }

    if (state.freeNotes && state.freeNotes.length) {
      lines.push("--- 持ち帰りメモ ---");
      state.freeNotes.forEach(function (note) {
        var d = new Date(note.ts);
        var timeStr = d.toLocaleString("ja-JP");
        lines.push("[" + timeStr + "] " + note.text);
      });
      lines.push("");
    }

    return lines.join("\n");
  }

  function render(step, meta) {
    ensureEl();
    var state = window.GPStoryState.get();

    var qaHtml = "";
    window.STORY_SCRIPT.steps.forEach(function (s) {
      if (s.ask) {
        var answer = state.answers[s.id] || "";
        qaHtml +=
          '<div class="story-closing-qa">' +
          '<p class="story-closing-qa-q">' + esc(s.ask) + "</p>" +
          '<p class="story-closing-qa-a">' + (answer.trim() ? esc(answer) : "<em>（未記入）</em>") + "</p>" +
          "</div>";
      }
    });

    var closingQHtml = "";
    (step.closingQuestions || []).forEach(function (q) {
      var answer = state.answers[q.id] || "";
      closingQHtml +=
        '<div class="story-closing-block">' +
        '<label class="story-closing-block-label" for="story-closing-input-' + esc(q.id) + '">' + esc(q.label) + "</label>" +
        '<textarea class="story-closing-input" id="story-closing-input-' + esc(q.id) + '" rows="2">' + esc(answer) + "</textarea>" +
        "</div>";
    });

    var notesHtml = "";
    if (state.freeNotes && state.freeNotes.length) {
      notesHtml = state.freeNotes
        .map(function (n) {
          var d = new Date(n.ts);
          return '<li><span class="story-closing-note-time">' + d.toLocaleTimeString("ja-JP") + "</span> " + esc(n.text) + "</li>";
        })
        .join("");
    } else {
      notesHtml = '<li class="story-closing-note-empty">（持ち帰りメモはありません）</li>';
    }

    overlayEl.innerHTML =
      '<div id="story-closing-panel">' +
      '<p id="story-closing-title">ご清聴ありがとうございました</p>' +
      '<p id="story-closing-talk">' + esc(step.talk) + "</p>" +
      "" +
      '<section class="story-closing-section">' +
      '<h2 class="story-closing-heading">最後に確認させてください</h2>' +
      closingQHtml +
      "</section>" +
      "" +
      '<section class="story-closing-section">' +
      '<h2 class="story-closing-heading">ここまでのヒアリング回答</h2>' +
      (qaHtml || '<p class="story-closing-empty">（ヒアリング回答はありません）</p>') +
      "</section>" +
      "" +
      '<section class="story-closing-section">' +
      '<h2 class="story-closing-heading">持ち帰りメモ</h2>' +
      '<ul class="story-closing-notes">' + notesHtml + "</ul>" +
      "</section>" +
      "" +
      '<div id="story-closing-actions">' +
      '<button type="button" id="story-closing-copy" class="story-closing-btn story-closing-btn--primary">📋 今日の内容をコピーする</button>' +
      '<button type="button" id="story-closing-cs" class="story-closing-btn story-closing-btn--secondary">次の打ち合わせを設定する</button>' +
      '<button type="button" id="story-closing-restart" class="story-closing-btn story-closing-btn--text">最初からやり直す</button>' +
      "</div>" +
      "</div>";

    // クロージング設問の入力を保存
    (step.closingQuestions || []).forEach(function (q) {
      var el = overlayEl.querySelector("#story-closing-input-" + q.id);
      if (el) {
        el.addEventListener("input", function () {
          window.GPStoryState.setAnswer(q.id, el.value);
        });
      }
    });

    overlayEl.querySelector("#story-closing-copy").addEventListener("click", function () {
      copyToClipboard(buildSummaryText(step));
    });
    overlayEl.querySelector("#story-closing-cs").addEventListener("click", function () {
      showToast("（デモ）実際にはここから日程調整ページに遷移します。");
    });
    overlayEl.querySelector("#story-closing-restart").addEventListener("click", function () {
      if (window.confirm("進行中の内容をリセットして最初の画面に戻ります。よろしいですか？")) {
        if (meta && meta.onRestart) meta.onRestart();
      }
    });

    overlayEl.classList.add("is-open");
  }

  function hide() {
    if (overlayEl) overlayEl.classList.remove("is-open");
  }

  window.GPStoryClosing = {
    render: render,
    hide: hide
  };
})();
