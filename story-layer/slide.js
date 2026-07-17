/*
 * GrowthPoint 商談デモ ストーリーレイヤー - 冒頭/幕間スライド
 * GPの12画面のどれでもない、story-layer専用のフルスクリーン画面。
 * closing.js と同じ「独立オーバーレイ」方式。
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
    overlayEl.id = "story-slide-overlay";
    document.body.appendChild(overlayEl);
  }

  function render(step) {
    ensureEl();
    var html = "";

    if (step.slideType === "act-open") {
      html =
        '<div id="story-slide-panel" class="story-slide-panel--act-open">' +
        '<div class="story-slide-act-number">' + esc(step.actNumber) + "</div>" +
        '<h1 class="story-slide-title">' + esc(step.title) + "</h1>" +
        (step.body ? '<p class="story-slide-body">' + esc(step.body) + "</p>" : "") +
        "</div>";
    } else if (step.slideType === "agenda") {
      var itemsHtml = (step.bullets || [])
        .map(function (b, i) {
          return (
            '<div class="story-slide-agenda-item">' +
            '<span class="story-slide-agenda-num">' + (i + 1) + "</span>" +
            '<span class="story-slide-agenda-text">' + esc(b) + "</span>" +
            "</div>"
          );
        })
        .join("");
      html =
        '<div id="story-slide-panel">' +
        '<h1 class="story-slide-title">' + esc(step.title) + "</h1>" +
        '<div class="story-slide-agenda-list">' + itemsHtml + "</div>" +
        (step.footnote ? '<p class="story-slide-footnote">' + esc(step.footnote) + "</p>" : "") +
        "</div>";
    } else {
      // "notice" とその他既定レイアウト：見出し＋箇条書き
      var bulletsHtml = (step.bullets || [])
        .map(function (b) {
          return "<li>" + esc(b) + "</li>";
        })
        .join("");
      html =
        '<div id="story-slide-panel">' +
        '<h1 class="story-slide-title">' + esc(step.title) + "</h1>" +
        '<ul class="story-slide-bullets">' + bulletsHtml + "</ul>" +
        "</div>";
    }

    overlayEl.innerHTML = html;
    overlayEl.classList.add("is-open");
  }

  function hide() {
    if (overlayEl) overlayEl.classList.remove("is-open");
  }

  window.GPStorySlide = {
    render: render,
    hide: hide
  };
})();
