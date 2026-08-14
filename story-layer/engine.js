/*
 * GrowthPoint 商談デモ ストーリーレイヤー - 進行エンジン
 * story-script.js のステップ配列を進行させ、
 * ・GP画面のルーターへの遷移指示
 * ・スポットライトの表示
 * ・トークパネル/スライド/クロージング画面の描画
 * ・「対象要素以外はクリックできない」制御
 * を束ねる。GP側の既存ファイルは一切変更しない（router.jsへの
 * reload()追加のみ、第2段階の最初のバージョンから既に入っている）。
 *
 * --- ステップが「どの経路で来ても同じ結果になる」ための設計 ---
 * 各ステップは、そのステップに到達したときに「あるべき状態」を宣言する。
 *   presetState        : { sessionStorageキー: 値 } を、画面を表示する前に必ず適用する
 *   requiresClickFirst : 開いておくべきモーダルの「開くボタン」のdata-demo-id。
 *                         毎回、ハイライトを解決する直前に（安全に）クリックし直す
 *   requiresVisible    : すでにこの要素が見えていれば requiresClickFirst を押さない。
 *                         押すたびに開閉が入れ替わるトグル（ドロップダウン等）を
 *                         二度押しして閉じてしまうのを防ぐ
 * これにより「次へ」で来ても「ハイライトを実際にクリック」して来ても、
 * 表示される内容は常に同じになる。
 */
(function () {
  "use strict";

  var STEPS = window.STORY_SCRIPT.steps;
  var ACTS_BY_ID = {};
  window.STORY_SCRIPT.acts.forEach(function (a) {
    ACTS_BY_ID[a.id] = a;
  });

  var awaitingStep = null; // 画面遷移待ちのステップ（MutationObserverが解決する）
  var fallbackTimer = null;
  var active = false;
  var highlightClickBinding = null; // { el, handler } - click-highlightで貼ったリスナーの後始末用
  var suppressClickGuard = false; // trueの間はonDocumentClickCaptureのブロックを素通しする（story-layer自身の内部クリック用）

  // click-highlightステップで貼った「once」リスナーを、実際にクリックされないまま
  // 次のステップへ進んだ場合に確実に外す。外さないと、同じ要素を後続ステップの
  // requiresClickFirst が再クリックしたときに、古いリスナーが誤発火して
  // 意図しない next() が走ってしまう（＝画面が1つ飛ばされる不具合）。
  function clearHighlightClickBinding() {
    if (highlightClickBinding) {
      highlightClickBinding.el.removeEventListener("click", highlightClickBinding.handler);
      highlightClickBinding = null;
    }
  }

  function getCurrentRoute() {
    var hash = window.location.hash || "";
    var m = hash.match(/^#\/([a-z0-9-]+)/i);
    return m ? m[1] : "";
  }

  function getStepIndex() {
    return window.GPStoryState.get().currentIndex;
  }

  function getCurrentStep() {
    return STEPS[getStepIndex()];
  }

  // ハイライト対象を解決する。highlightAttrs があれば、同じdata-demo-idを持つ
  // 要素が複数存在しても一意に絞り込む（例: 配信グループの行、コンテンツの詳細ボタン等）
  function resolveHighlightEl(step) {
    if (!step || !step.highlightDemoId) return null;
    var selector = '[data-demo-id="' + step.highlightDemoId + '"]';
    if (step.highlightAttrs) {
      Object.keys(step.highlightAttrs).forEach(function (attr) {
        selector += "[" + attr + '="' + step.highlightAttrs[attr] + '"]';
      });
    }
    return document.querySelector(selector);
  }

  function applyPresetState(step) {
    if (!step.presetState) return;
    Object.keys(step.presetState).forEach(function (key) {
      try {
        sessionStorage.setItem(key, step.presetState[key]);
      } catch (e) {
        /* sessionStorageが使えなくても進行は続ける */
      }
    });
  }

  // 要素が「実際に見えているか」を判定する。
  // ドロップダウンやモーダルは display:none ではなく opacity:0 / visibility:hidden で
  // 閉じていることがあり、その状態でも getBoundingClientRect は大きさを返す。
  // そのため見た目の状態も合わせて確認する。
  function isVisible(el) {
    if (!el || !document.body.contains(el)) return false;
    var style = window.getComputedStyle(el);
    if (style.display === "none" || style.visibility === "hidden") return false;
    if (parseFloat(style.opacity) === 0) return false;
    var rect = el.getBoundingClientRect();
    return rect.width > 0 && rect.height > 0;
  }

  // モーダルなど「開いておくべきUI状態」を、ハイライト直前に毎回保証する。
  //
  // requiresVisible を指定した場合は、その要素がすでに見えていればクリックしない。
  // ドロップダウンの「開く」ボタンのように、押すたびに開閉が入れ替わるトグルを
  // 二度押しして閉じてしまうのを防ぐためのもの（指定しなければ従来どおり毎回押す）。
  //
  // 注意: このクリックは story-layer 自身が発行する「内部操作」であり、
  // resolveHighlightEl(現在のステップ)が指す要素とは別の要素（モーダルの
  // 「開くボタン」）を対象にする。onDocumentClickCapture の許可判定は
  // 現在のステップのハイライト対象しか許可しないため、素通しにしないと
  // このクリック自体がブロックされてモーダルが開かない。そのため、
  // 実行中は suppressClickGuard で捕捉フィルタを一時的に無効化する。
  function ensureRequiredUiState(step) {
    if (!step.requiresClickFirst) return;
    if (step.requiresVisible) {
      var already = document.querySelector('[data-demo-id="' + step.requiresVisible + '"]');
      if (isVisible(already)) return;
    }
    var opener = document.querySelector('[data-demo-id="' + step.requiresClickFirst + '"]');
    if (!opener) return;
    suppressClickGuard = true;
    try {
      opener.click();
    } finally {
      suppressClickGuard = false;
    }
  }

  // ------------------------------------------------------------------
  // 画面再描画の検知（MutationObserver。router.js の navigate() 自体には手を入れない）
  // ------------------------------------------------------------------
  var mainContentEl = null;
  var observer = null;

  function setupObserver() {
    mainContentEl = document.getElementById("gp-main-content");
    if (!mainContentEl || !window.MutationObserver) return;
    observer = new MutationObserver(function () {
      if (!awaitingStep) return;
      var step = awaitingStep;
      awaitingStep = null;
      window.clearTimeout(fallbackTimer);
      window.requestAnimationFrame(function () {
        activateStepVisuals(step);
      });
    });
    observer.observe(mainContentEl, { childList: true, subtree: false });
  }

  // ------------------------------------------------------------------
  // ステップの表示反映
  // ------------------------------------------------------------------
  function activateStepVisuals(step) {
    clearHighlightClickBinding();
    var index = STEPS.indexOf(step);
    var act = ACTS_BY_ID[step.actId];

    if (step.screen === "__closing__") {
      window.GPSpotlight.hide();
      window.GPStorySlide.hide();
      window.GPStoryClosing.render(step, { onRestart: restart });
      window.GPStoryPanel.render(step, {
        index: index + 1,
        total: STEPS.length,
        actLabel: act ? act.label : "",
        isFirst: index === 0,
        isClosing: true
      });
      return;
    }
    window.GPStoryClosing.hide();

    if (step.screen === "__slide__") {
      window.GPSpotlight.hide();
      window.GPStorySlide.render(step);
      window.GPStoryPanel.render(step, {
        index: index + 1,
        total: STEPS.length,
        actLabel: act ? act.label : "",
        isFirst: index === 0,
        isLast: index === STEPS.length - 1,
        isSlide: true
      });
      return;
    }
    window.GPStorySlide.hide();

    window.GPStoryPanel.render(step, {
      index: index + 1,
      total: STEPS.length,
      actLabel: act ? act.label : "",
      isFirst: index === 0,
      isLast: index === STEPS.length - 1
    });

    ensureRequiredUiState(step);

    var el = resolveHighlightEl(step);
    if (el) {
      // 要素は見つかったが「閉じたドロップダウン」等で見えていないケースを検知する。
      // ハイライトだけが空中に出てクリックもできない状態になるため、台本側の
      // requiresClickFirst / requiresVisible の指定漏れを疑う。
      if (!isVisible(el)) {
        window.console && window.console.warn && window.console.warn(
          "story-layer: highlight要素が表示されていません（開く操作が必要かもしれません）: " + step.highlightDemoId
        );
      }
      el.scrollIntoView({ block: "center", behavior: "smooth" });
      window.GPSpotlight.show(el, {
        label: step.advanceOn === "click-highlight" ? "ここをクリック" : null
      });
      if (step.advanceOn === "click-highlight") {
        el.addEventListener("click", onHighlightClicked, { once: true });
        highlightClickBinding = { el: el, handler: onHighlightClicked };
      }
    } else {
      if (step.highlightDemoId) {
        window.console && window.console.warn && window.console.warn("story-layer: highlight要素が見つかりません: " + step.highlightDemoId);
      }
      window.GPSpotlight.hide();
    }
  }

  function onHighlightClicked() {
    // 実際のクリック動作（画面遷移・モーダル開閉等）が先に走るのを待ってから進める
    window.setTimeout(function () {
      next();
    }, 60);
  }

  // ------------------------------------------------------------------
  // ステップ遷移
  // ------------------------------------------------------------------
  function goToStep(index) {
    if (index < 0 || index >= STEPS.length) return;
    var step = STEPS[index];
    window.GPStoryState.setIndex(index);
    applyPresetState(step);

    if (step.screen === "__closing__" || step.screen === "__slide__") {
      window.clearTimeout(fallbackTimer);
      awaitingStep = null;
      activateStepVisuals(step);
      return;
    }

    var currentRoute = getCurrentRoute();
    var isSameScreen = step.screen === currentRoute;
    // presetStateを持つステップは、同じ画面のままでも必ず作り直す
    // （sessionStorageの変更を確実に描画へ反映させるため）
    var needsForceReload = isSameScreen && !!step.presetState;

    if (!isSameScreen) {
      awaitingStep = step;
      window.GPMock.router.go(step.screen);
      scheduleFallback(step);
    } else if (needsForceReload) {
      awaitingStep = step;
      window.GPMock.router.reload();
      scheduleFallback(step);
    } else {
      activateStepVisuals(step);
    }
  }

  function scheduleFallback(step) {
    window.clearTimeout(fallbackTimer);
    fallbackTimer = window.setTimeout(function () {
      if (awaitingStep === step) {
        awaitingStep = null;
        activateStepVisuals(step);
      }
    }, 300);
  }

  function next() {
    var idx = getStepIndex();
    if (idx < STEPS.length - 1) {
      goToStep(idx + 1);
    }
  }

  function prev() {
    var idx = getStepIndex();
    if (idx > 0) {
      goToStep(idx - 1);
    }
  }

  function restart() {
    window.GPStoryState.reset();
    window.GPStoryClosing.hide();
    window.GPStorySlide.hide();
    goToStep(0);
  }

  function addFreeNote(text) {
    window.GPStoryState.addFreeNote(text);
  }

  // ------------------------------------------------------------------
  // クリック制御:
  //   advanceOn === "click-highlight" のステップだけ、ハイライト対象の中の
  //   クリックを許可する（その場所を押すことで進む、本物の体験）。
  //   advanceOn === "next-button"（解説専用）のステップは、対象の中も含めて
  //   すべてのクリックをブロックする（広いパネルをハイライトしたときに、
  //   中の別ボタンを誤って露出させないため）。
  //   パネル・持ち帰りメモ・スライド・クロージングは常に操作可能。
  // ------------------------------------------------------------------
  function onDocumentClickCapture(e) {
    if (!active) return;
    if (suppressClickGuard) return;
    if (e.target.closest("#story-panel")) return;
    if (e.target.closest("#story-note-modal")) return;
    if (e.target.closest("#story-closing-overlay")) return;
    if (e.target.closest("#story-slide-overlay")) return;

    var step = getCurrentStep();
    if (!step || step.screen === "__closing__" || step.screen === "__slide__") return;

    var highlightEl = resolveHighlightEl(step);
    var allowed =
      highlightEl &&
      step.advanceOn === "click-highlight" &&
      (highlightEl === e.target || highlightEl.contains(e.target));
    if (allowed) return;

    // それ以外は全てブロック（誤クリックで壊れないことを最優先）
    e.preventDefault();
    e.stopPropagation();
    if (e.stopImmediatePropagation) e.stopImmediatePropagation();
    if (highlightEl) {
      window.GPSpotlight.nudge();
    }
  }

  // ------------------------------------------------------------------
  // 起動
  // ------------------------------------------------------------------
  function start() {
    setupObserver();
    window.GPStoryPanel.init({
      onNext: next,
      onPrev: prev,
      onRestart: restart,
      onAddNote: addFreeNote
    });
    document.addEventListener("click", onDocumentClickCapture, true);
    document.body.classList.add("story-active");
    active = true;
    goToStep(getStepIndex());
  }

  window.GPStoryEngine = {
    start: start,
    next: next,
    prev: prev,
    restart: restart
  };
})();
