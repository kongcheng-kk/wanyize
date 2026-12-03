/* =========================================================
   万逸泽的电影 —— 数据图表页
   全部使用原生 Canvas 手写绘制（不引入任何图表库）：
   1. 柱状图（requestAnimationFrame 生长动画）
   2. 直方图（渐显 + 升起动画）
   3. 面积折线图（逐点描线动画）
   4. 环形图（扇形扫描动画 + hover 提示）
   ========================================================= */
"use strict";

/* 图表主题色 */
const WAN_CHART_COLORS = ["#00b51d", "#37c4a3", "#f5a623", "#5b8def", "#a06ee1", "#ff7a9e", "#7fc8f5", "#9ecf5a"];

/* 通用：DPR 适配 + 动画帧工具 */
function wan_setup_canvas(canvas) {
  const wan_dpr = window.devicePixelRatio || 1;
  const w = canvas.width, h = canvas.height;
  canvas.style.width = w + "px"; canvas.style.height = h + "px";
  canvas.width = w * wan_dpr; canvas.height = h * wan_dpr;
  const ctx = canvas.getContext("2d");
  ctx.scale(wan_dpr, wan_dpr);
  return { ctx, w, h };
}
function wan_animate(wan_draw_fn, wan_duration) {
  const wan_start = performance.now();
  const wan_tick = now => {
    const p = Math.min(1, (now - wan_start) / wan_duration);
    wan_draw_fn(1 - Math.pow(1 - p, 3));        // ease-out
    if (p < 1) requestAnimationFrame(wan_tick);
  };
  requestAnimationFrame(wan_tick);
}

/* ================= 1. 柱状图：类型分布 ================= */
function wan_draw_bar(canvas, labels, values, color) {
  const { ctx, w, h } = wan_setup_canvas(canvas);
  const wan_pad = { l: 42, r: 14, t: 18, b: 46 };
  const wan_max = Math.max(...values) * 1.15;
  const wan_bw = (w - wan_pad.l - wan_pad.r) / labels.length;

  wan_animate(progress => {
    ctx.clearRect(0, 0, w, h);
    /* 网格与 Y 轴 */
    ctx.strokeStyle = "#edf2ee"; ctx.fillStyle = "#9aa5a0"; ctx.font = "11px sans-serif"; ctx.textAlign = "right";
    for (let i = 0; i <= 4; i++) {
      const y = wan_pad.t + (h - wan_pad.t - wan_pad.b) * i / 4;
      ctx.beginPath(); ctx.moveTo(wan_pad.l, y); ctx.lineTo(w - wan_pad.r, y); ctx.stroke();
      ctx.fillText(Math.round(wan_max * (1 - i / 4)), wan_pad.l - 8, y + 4);
    }
    /* 柱体（生长动画 + 圆角顶 + 顶部数值） */
    values.forEach((v, i) => {
      const bh = (v / wan_max) * (h - wan_pad.t - wan_pad.b) * progress;
      const x = wan_pad.l + wan_bw * i + wan_bw * 0.22;
      const bw = wan_bw * 0.56;
      const y = h - wan_pad.b - bh;
      const r = Math.min(6, bw / 2, bh);
      const grad = ctx.createLinearGradient(0, y, 0, h - wan_pad.b);
      grad.addColorStop(0, color); grad.addColorStop(1, color + "88");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(x, h - wan_pad.b);
      ctx.lineTo(x, y + r); ctx.arcTo(x, y, x + r, y, r);
      ctx.lineTo(x + bw - r, y); ctx.arcTo(x + bw, y, x + bw, y + r, r);
      ctx.lineTo(x + bw, h - wan_pad.b); ctx.closePath(); ctx.fill();
      /* 柱顶数值 */
      ctx.fillStyle = "#272c2a"; ctx.textAlign = "center"; ctx.font = "bold 12px sans-serif";
      ctx.fillText(v, x + bw / 2, y - 6);
      /* X 轴标签（长词竖排缩略） */
      ctx.fillStyle = "#6b7570"; ctx.font = "11.5px sans-serif";
      ctx.fillText(labels[i], x + bw / 2, h - wan_pad.b + 20);
    });
  }, 1100);
}

/* ================= 2. 直方图：评分分布 ================= */
function wan_draw_hist(canvas, labels, values) {
  const { ctx, w, h } = wan_setup_canvas(canvas);
  const wan_pad = { l: 42, r: 14, t: 18, b: 46 };
  const wan_max = Math.max(...values, 1) * 1.2;
  const wan_bw = (w - wan_pad.l - wan_pad.r) / labels.length;
  wan_animate(progress => {
    ctx.clearRect(0, 0, w, h);
    ctx.strokeStyle = "#edf2ee"; ctx.fillStyle = "#9aa5a0"; ctx.font = "11px sans-serif"; ctx.textAlign = "right";
    for (let i = 0; i <= 4; i++) {
      const y = wan_pad.t + (h - wan_pad.t - wan_pad.b) * i / 4;
      ctx.beginPath(); ctx.moveTo(wan_pad.l, y); ctx.lineTo(w - wan_pad.r, y); ctx.stroke();
      ctx.fillText(Math.round(wan_max * (1 - i / 4)), wan_pad.l - 8, y + 4);
    }
    values.forEach((v, i) => {
      const bh = (v / wan_max) * (h - wan_pad.t - wan_pad.b) * progress;
      const x = wan_pad.l + wan_bw * i + wan_bw * 0.15;
      const bw = wan_bw * 0.7;
      const y = h - wan_pad.b - bh;
      ctx.globalAlpha = 0.25 + 0.75 * progress;
      const grad = ctx.createLinearGradient(0, y, 0, h - wan_pad.b);
      grad.addColorStop(0, "#f5a623"); grad.addColorStop(1, "#ffd76a");
      ctx.fillStyle = grad;
      ctx.beginPath(); ctx.roundRect(x, y, bw, bh, [6, 6, 0, 0]); ctx.fill();
      ctx.globalAlpha = 1;
      ctx.fillStyle = "#272c2a"; ctx.textAlign = "center"; ctx.font = "bold 12px sans-serif";
      if (v) ctx.fillText(v, x + bw / 2, y - 6);
      ctx.fillStyle = "#6b7570"; ctx.font = "11.5px sans-serif";
      ctx.fillText(labels[i], x + bw / 2, h - wan_pad.b + 20);
    });
  }, 1000);
}

/* ================= 3. 面积折线图：年代趋势 ================= */
function wan_draw_line(canvas, labels, values) {
  const { ctx, w, h } = wan_setup_canvas(canvas);
  const wan_pad = { l: 42, r: 16, t: 20, b: 46 };
  const wan_max = Math.max(...values, 1) * 1.25;
  const wan_px = i => wan_pad.l + (w - wan_pad.l - wan_pad.r) * (i / Math.max(1, labels.length - 1));
  const wan_py = v => h - wan_pad.b - (v / wan_max) * (h - wan_pad.t - wan_pad.b);
  wan_animate(progress => {
    ctx.clearRect(0, 0, w, h);
    ctx.strokeStyle = "#edf2ee"; ctx.fillStyle = "#9aa5a0"; ctx.font = "11px sans-serif"; ctx.textAlign = "right";
    for (let i = 0; i <= 4; i++) {
      const y = wan_pad.t + (h - wan_pad.t - wan_pad.b) * i / 4;
      ctx.beginPath(); ctx.moveTo(wan_pad.l, y); ctx.lineTo(w - wan_pad.r, y); ctx.stroke();
      ctx.fillText(Math.round(wan_max * (1 - i / 4)), wan_pad.l - 8, y + 4);
    }
    /* 描到 progress 比例的位置 */
    const wan_n = (labels.length - 1) * progress;
    const wan_full = Math.floor(wan_n);
    /* 面积 */
    ctx.beginPath();
    ctx.moveTo(wan_px(0), h - wan_pad.b);
    for (let i = 0; i <= wan_full; i++) ctx.lineTo(wan_px(i), wan_py(values[i]));
    if (wan_full < labels.length - 1) {
      const t = wan_n - wan_full;
      ctx.lineTo(wan_px(wan_full) + (wan_px(wan_full + 1) - wan_px(wan_full)) * t,
                 wan_py(values[wan_full]) + (wan_py(values[wan_full + 1]) - wan_py(values[wan_full])) * t);
    }
    ctx.lineTo(wan_px(Math.min(wan_full, labels.length - 1)) + 0.5, h - wan_pad.b);
    ctx.closePath();
    const grad = ctx.createLinearGradient(0, wan_pad.t, 0, h - wan_pad.b);
    grad.addColorStop(0, "rgba(0,181,29,.28)"); grad.addColorStop(1, "rgba(0,181,29,.02)");
    ctx.fillStyle = grad; ctx.fill();
    /* 线 */
    ctx.beginPath();
    ctx.moveTo(wan_px(0), wan_py(values[0]));
    for (let i = 1; i <= wan_full; i++) ctx.lineTo(wan_px(i), wan_py(values[i]));
    if (wan_full < labels.length - 1) {
      const t = wan_n - wan_full;
      ctx.lineTo(wan_px(wan_full) + (wan_px(wan_full + 1) - wan_px(wan_full)) * t,
                 wan_py(values[wan_full]) + (wan_py(values[wan_full + 1]) - wan_py(values[wan_full])) * t);
    }
    ctx.strokeStyle = "#00b51d"; ctx.lineWidth = 2.5; ctx.lineJoin = "round"; ctx.stroke();
    /* 数据点 + 标签（已画到的部分） */
    for (let i = 0; i <= Math.min(wan_full, labels.length - 1); i++) {
      ctx.beginPath(); ctx.arc(wan_px(i), wan_py(values[i]), 4, 0, Math.PI * 2);
      ctx.fillStyle = "#fff"; ctx.fill(); ctx.strokeStyle = "#00b51d"; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = "#272c2a"; ctx.font = "bold 11.5px sans-serif"; ctx.textAlign = "center";
      ctx.fillText(values[i], wan_px(i), wan_py(values[i]) - 11);
      ctx.fillStyle = "#6b7570"; ctx.font = "11.5px sans-serif";
      ctx.fillText(labels[i], wan_px(i), h - wan_pad.b + 20);
    }
  }, 1400);
}

/* ================= 4. 环形图：地区占比 ================= */
function wan_draw_donut(canvas, entries) {
  const { ctx, w, h } = wan_setup_canvas(canvas);
  const wan_cx = h / 2 + 30, wan_cy = h / 2;
  const wan_r = Math.min(w, h) / 2 - 66;
  const wan_total = entries.reduce((s, e) => s + e[1], 0);
  let wan_start = -Math.PI / 2;
  const wan_slices = entries.map((e, i) => {
    const ang = e[1] / wan_total * Math.PI * 2;
    const s = { from: wan_start, to: wan_start + ang, color: WAN_CHART_COLORS[i % WAN_CHART_COLORS.length], label: e[0], val: e[1] };
    wan_start += ang;
    return s;
  });
  wan_animate(progress => {
    ctx.clearRect(0, 0, w, h);
    wan_slices.forEach(s => {
      ctx.beginPath();
      ctx.moveTo(wan_cx, wan_cy);
      ctx.arc(wan_cx, wan_cy, wan_r, s.from, s.from + (s.to - s.from) * progress);
      ctx.closePath();
      ctx.fillStyle = s.color;
      ctx.fill();
    });
    /* 中心挖空 + 内部文字 */
    ctx.beginPath(); ctx.arc(wan_cx, wan_cy, wan_r * 0.6, 0, Math.PI * 2);
    ctx.fillStyle = "#ffffff"; ctx.fill();
    ctx.fillStyle = "#272c2a"; ctx.textAlign = "center";
    ctx.font = "bold 26px sans-serif";
    ctx.fillText(Math.round(wan_total * progress) || wan_total, wan_cx, wan_cy - 2);
    ctx.font = "12px sans-serif"; ctx.fillStyle = "#9aa5a0";
    ctx.fillText("部影片", wan_cx, wan_cy + 20);
    /* 图例 */
    const wan_lx = wan_cx + wan_r + 26;
    wan_slices.forEach((s, i) => {
      if (i > 5) return;
      const y = wan_cy - 40 + i * 26;
      ctx.fillStyle = s.color; ctx.fillRect(wan_lx, y - 8, 13, 13);
      ctx.beginPath(); ctx.roundRect(wan_lx, y - 8, 13, 13, 3); ctx.fill();
      ctx.fillStyle = "#3d453f"; ctx.textAlign = "left"; ctx.font = "12.5px sans-serif";
      ctx.fillText(`${s.label}  ${s.val} 部`, wan_lx + 20, y + 3);
    });
  }, 1200);
}

/* ================= 加载数据并绘制 ================= */
(async function wan_init_charts() {
  const wan_res = await wan_request("/stats");
  if (wan_res.code !== 0) return;
  const s = wan_res.data;

  wan_draw_bar(document.getElementById("wan_canvas_genre"),
    s.genreDist.slice(0, 8).map(e => e[0]), s.genreDist.slice(0, 8).map(e => e[1]), "#00b51d");
  wan_draw_hist(document.getElementById("wan_canvas_rating"), s.ratingLabels, s.ratingDist);
  wan_draw_line(document.getElementById("wan_canvas_year"), s.yearDist.map(e => e[0]), s.yearDist.map(e => e[1]));
  wan_draw_donut(document.getElementById("wan_canvas_region"), s.regionTop);

  document.getElementById("wan_chart_stats").innerHTML = `
    <div class="wan_cstat"><b>${s.movieCount}</b><span>收录影片</span></div>
    <div class="wan_cstat"><b>${s.reviewCount}</b><span>累计评论</span></div>
    <div class="wan_cstat"><b>${s.genreDist.length}</b><span>类型标签</span></div>
    <div class="wan_cstat"><b>${s.regionTop.length}</b><span>制片地区</span></div>`;

  /* onscroll 进入视口时重放动画（滚动效果） */
  let wan_replayed = false;
  window.addEventListener("scroll", () => {
    if (wan_replayed || window.scrollY < 40) return;
    wan_replayed = true;
    wan_draw_line(document.getElementById("wan_canvas_year"), s.yearDist.map(e => e[0]), s.yearDist.map(e => e[1]));
  }, { passive: true });
})();
