/*
 * GrowthPoint 商談デモ ストーリーレイヤー - 状態管理
 * 現在ステップ・ヒアリング回答・持ち帰りメモを保持する。
 * sessionStorage にミラーするため、誤ってリロードしても
 * タブを閉じるまでは商談の進行状況が失われない。
 */
(function () {
  "use strict";

  var STORAGE_KEY = "gpmock_story_state_v1";

  function defaultState() {
    return {
      currentIndex: 0,
      answers: {}, // stepId -> 回答文字列
      freeNotes: [] // { ts, text }
    };
  }

  var state = defaultState();

  function load() {
    try {
      var raw = sessionStorage.getItem(STORAGE_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (parsed && typeof parsed === "object") {
          state.currentIndex = typeof parsed.currentIndex === "number" ? parsed.currentIndex : 0;
          state.answers = parsed.answers || {};
          state.freeNotes = parsed.freeNotes || [];
        }
      }
    } catch (e) {
      // sessionStorageが使えない環境（file://の一部制限等）でも動作は続行する
    }
  }

  function save() {
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      /* 保存できなくてもデモの進行自体は継続する */
    }
  }

  load();

  window.GPStoryState = {
    get: function () {
      return state;
    },
    setIndex: function (index) {
      state.currentIndex = index;
      save();
    },
    setAnswer: function (stepId, value) {
      state.answers[stepId] = value;
      save();
    },
    getAnswer: function (stepId) {
      return state.answers[stepId] || "";
    },
    addFreeNote: function (text) {
      if (!text || !text.trim()) return;
      state.freeNotes.push({ ts: Date.now(), text: text.trim() });
      save();
    },
    reset: function () {
      state = defaultState();
      save();
    }
  };
})();
