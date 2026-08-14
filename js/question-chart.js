/*
 * GrowthPoint デモモック - 設問グラフ描画
 * 本番: ui-lib-src/src/js/behaviors/question-chart.js（Chart.js を使用）
 *
 * このモックは外部ライブラリを一切読み込まない方針のため、Chart.js は使わず
 * 同じ見た目になるように canvas へ直接描画している。対応しているのは
 * アンケート全体結果で実際に使われる2種類だけ:
 *   bar-vertical … 縦棒グラフ（凡例なし・角丸4px・Y軸に「名」）
 *   doughnut     … ドーナツ（cutout 70%・中央にラベルと値）
 *
 * 色・軸の色・パレットは本番の question-chart.js と同じ値を使っている。
 * 本番同様、survey モードでは選択肢リスト（ui-lib-question-choice-list）の
 * スウォッチ色をグラフの色に合わせて上書きする。
 */
(function () {
  "use strict";

  var AXIS_TICK_COLOR = "#000000";
  var AXIS_GRID_COLOR = "#D1D1D1";
  var SURVEY_BINARY_POSITIVE_COLOR = "#5D3CFF";
  var SURVEY_BINARY_NEGATIVE_COLOR = "#D1D1D1";
  var SURVEY_PALETTE = [
    "#5d3cff",
    "#07c847",
    "#ff9012",
    "#2a71ff",
    "#ffcc00",
    "#00d8ff",
    "#f310ab"
  ];
  var FONT_BASE = "'Noto Sans JP', 'Hiragino Kaku Gothic ProN', 'Yu Gothic', sans-serif";

  // 本番 truncateTickLabel と同じ（11文字を超えたら「…」）
  function truncateTickLabel(value, maxChars) {
    var limit = maxChars || 11;
    if (typeof value !== "string" || value.length <= limit) return value;
    return value.slice(0, limit) + "…";
  }

  function resolveColors(values) {
    return values.map(function (_, index) {
      return SURVEY_PALETTE[index % SURVEY_PALETTE.length];
    });
  }

  // 角丸の上端だけ丸い矩形（Chart.js の borderRadius: 4 に相当）
  function roundedTopRect(ctx, x, y, width, height, radius) {
    var r = Math.min(radius, width / 2, Math.abs(height));
    ctx.beginPath();
    ctx.moveTo(x, y + height);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.lineTo(x + width - r, y);
    ctx.quadraticCurveTo(x + width, y, x + width, y + r);
    ctx.lineTo(x + width, y + height);
    ctx.closePath();
    ctx.fill();
  }

  // Y軸の目盛りを決める（本番 resolveValueTickOptions と同じ考え方:
  // 最大5以下なら1刻み、それ以上は最大6本に収める）
  function buildTicks(maxValue) {
    if (!(maxValue > 0)) return [0, 1];
    if (maxValue <= 5) {
      var small = [];
      for (var i = 0; i <= maxValue; i++) small.push(i);
      return small;
    }
    var step = Math.ceil(maxValue / 5);
    var ticks = [];
    for (var v = 0; v <= maxValue + step - 1; v += step) ticks.push(v);
    return ticks;
  }

  function setupCanvas(canvas) {
    var ratio = window.devicePixelRatio || 1;
    var width = canvas.clientWidth;
    var height = canvas.clientHeight;
    if (!width || !height) return null;
    canvas.width = Math.floor(width * ratio);
    canvas.height = Math.floor(height * ratio);
    var ctx = canvas.getContext("2d");
    if (!ctx) return null;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.clearRect(0, 0, width, height);
    return { ctx: ctx, width: width, height: height };
  }

  function drawBarVertical(canvas, labels, values) {
    var setup = setupCanvas(canvas);
    if (!setup) return;
    var ctx = setup.ctx;
    var colors = resolveColors(values);

    var maxValue = Math.max.apply(null, values.concat([0]));
    var ticks = buildTicks(maxValue);
    var axisMax = ticks[ticks.length - 1] || 1;

    var padLeft = 40;
    var padRight = 8;
    var padTop = 12;

    // ラベルが横に並びきらない場合は傾ける（Chart.js の maxRotation 相当）。
    // 傾けるぶん下側の余白を広げる必要があるので、先に判定しておく。
    var displayLabels = labels.map(function (label) { return truncateTickLabel(label); });
    ctx.font = "12px " + FONT_BASE;
    var slotWidth = (setup.width - padLeft - padRight) / Math.max(values.length, 1);
    var maxLabelWidth = displayLabels.reduce(function (max, label) {
      return Math.max(max, ctx.measureText(label).width);
    }, 0);
    var isRotated = maxLabelWidth > slotWidth - 4;
    if (isRotated) {
      // 傾けた分だけ横に長くなり、左端のラベルがはみ出すので短めに丸める
      displayLabels = labels.map(function (label) { return truncateTickLabel(label, 8); });
      maxLabelWidth = displayLabels.reduce(function (max, label) {
        return Math.max(max, ctx.measureText(label).width);
      }, 0);
    }
    var padBottom = isRotated
      ? Math.min(Math.round(maxLabelWidth * 0.71) + 16, Math.round(setup.height * 0.45))
      : 34;

    var plotW = setup.width - padLeft - padRight;
    var plotH = setup.height - padTop - padBottom;
    if (plotW <= 0 || plotH <= 0) return;

    // Y軸グリッドと目盛り（本番は y 軸のみグリッド表示・x 軸は非表示）
    ctx.font = "10px " + FONT_BASE;
    ctx.fillStyle = AXIS_TICK_COLOR;
    ctx.strokeStyle = AXIS_GRID_COLOR;
    ctx.lineWidth = 1;
    ctx.textAlign = "right";
    ctx.textBaseline = "middle";
    ticks.forEach(function (tick) {
      var y = padTop + plotH - (tick / axisMax) * plotH;
      ctx.beginPath();
      ctx.moveTo(padLeft, Math.round(y) + 0.5);
      ctx.lineTo(padLeft + plotW, Math.round(y) + 0.5);
      ctx.stroke();
      ctx.fillText(tick + "名", padLeft - 6, y);
    });

    // 棒
    var slot = plotW / values.length;
    var barWidth = Math.min(slot * 0.6, 56);
    values.forEach(function (value, index) {
      var height = axisMax > 0 ? (value / axisMax) * plotH : 0;
      var x = padLeft + slot * index + (slot - barWidth) / 2;
      var y = padTop + plotH - height;
      ctx.fillStyle = colors[index];
      if (height > 0) roundedTopRect(ctx, x, y, barWidth, height, 4);
    });

    // X軸ラベル（入りきらないときは45度傾ける）
    ctx.fillStyle = AXIS_TICK_COLOR;
    ctx.font = "12px " + FONT_BASE;
    displayLabels.forEach(function (label, index) {
      var x = padLeft + slot * index + slot / 2;
      var y = padTop + plotH + 8;
      if (isRotated) {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(-Math.PI / 4);
        ctx.textAlign = "right";
        ctx.textBaseline = "middle";
        ctx.fillText(label, 0, 0);
        ctx.restore();
      } else {
        ctx.textAlign = "center";
        ctx.textBaseline = "top";
        ctx.fillText(label, x, y);
      }
    });
  }

  function drawDoughnut(canvas, values) {
    var setup = setupCanvas(canvas);
    if (!setup) return;
    var ctx = setup.ctx;
    // 本番 resolveBinaryDonutColors: survey の2択は紫とグレーで固定
    var colors = values.length === 2
      ? [SURVEY_BINARY_POSITIVE_COLOR, SURVEY_BINARY_NEGATIVE_COLOR]
      : resolveColors(values);

    var total = values.reduce(function (sum, v) { return sum + v; }, 0);
    var cx = setup.width / 2;
    var cy = setup.height / 2;
    var outer = Math.min(setup.width, setup.height) / 2 - 4;
    var inner = outer * 0.7; // cutout: "70%"
    if (outer <= 0) return;

    if (total <= 0) {
      ctx.beginPath();
      ctx.arc(cx, cy, outer, 0, Math.PI * 2);
      ctx.arc(cx, cy, inner, 0, Math.PI * 2, true);
      ctx.fillStyle = AXIS_GRID_COLOR;
      ctx.fill("evenodd");
      return;
    }

    var start = -Math.PI / 2;
    values.forEach(function (value, index) {
      if (value <= 0) return;
      var angle = (value / total) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(cx, cy, outer, start, start + angle);
      ctx.arc(cx, cy, inner, start + angle, start, true);
      ctx.closePath();
      ctx.fillStyle = colors[index];
      ctx.fill();
      start += angle;
    });
  }

  // 選択肢リストのスウォッチ色をグラフの色に合わせる（本番と同じ挙動）
  function syncSwatches(chartEl, values, colors) {
    var selector = chartEl.getAttribute("data-chart-swatch-target");
    if (!selector) return;
    var list = document.querySelector(selector);
    if (!list) return;
    var items = list.querySelectorAll(".ui-lib-question-choice-list__item");
    if (items.length !== values.length) return;
    for (var i = 0; i < items.length; i++) {
      var swatch = items[i].querySelector(".ui-lib-question-choice-list__swatch");
      if (swatch && colors[i]) swatch.style.backgroundColor = colors[i];
    }
  }

  function initOne(chartEl) {
    var canvas = chartEl.querySelector("canvas");
    if (!canvas) return;
    var type = chartEl.getAttribute("data-chart-type") || "bar-vertical";
    var labels = JSON.parse(chartEl.getAttribute("data-chart-labels") || "[]");
    var values = JSON.parse(chartEl.getAttribute("data-chart-values") || "[]");

    if (type === "doughnut") {
      var centerLabel = chartEl.querySelector(".ui-lib-question-chart__center-label");
      var centerValue = chartEl.querySelector(".ui-lib-question-chart__center-value");
      var donutColors = values.length === 2
        ? [SURVEY_BINARY_POSITIVE_COLOR, SURVEY_BINARY_NEGATIVE_COLOR]
        : resolveColors(values);
      if (centerLabel) centerLabel.textContent = chartEl.getAttribute("data-chart-center-label") || "";
      if (centerValue) {
        centerValue.textContent = chartEl.getAttribute("data-chart-center-value") || "";
        centerValue.style.color = donutColors[0];
      }
      drawDoughnut(canvas, values);
      syncSwatches(chartEl, values, donutColors);
    } else {
      drawBarVertical(canvas, labels, values);
      syncSwatches(chartEl, values, resolveColors(values));
    }
  }

  function initQuestionCharts(root) {
    var scope = root || document;
    var charts = scope.querySelectorAll("[data-question-chart]");
    for (var i = 0; i < charts.length; i++) {
      initOne(charts[i]);
    }
  }

  // 画面幅が変わったら描き直す（canvasは自動で伸縮しないため）
  var resizeTimer = null;
  window.addEventListener("resize", function () {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(function () {
      initQuestionCharts(document);
    }, 150);
  });

  window.GPMock = window.GPMock || {};
  window.GPMock.initQuestionCharts = initQuestionCharts;
})();
