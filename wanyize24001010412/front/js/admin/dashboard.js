/* 万逸泽的电影 —— 后台仪表盘：统计卡数字滚动 + Canvas 折线/环形图动画 */
"use strict";

(async function wan_init_dashboard() {
  if (!wan_admin_guard()) return;
  wan_admin_layout("dashboard");

  const wan_res = await wan_admin_request("/admin/stats");
  if (wan_res.code !== 0) return;
  const s = wan_res.data;

  /* ---------- 统计卡数字滚动动画 ---------- */
  const wan_stats = [s.movieCount, s.celebCount, s.reviewCount, s.userCount];
  document.querySelectorAll("#wa_stat_grid .wa_stat b").forEach((el, i) => {
    const target = wan_stats[i];
    const start = performance.now();
    const tick = now => {
      const p = Math.min(1, (now - start) / 900);
      el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });

  /* ---------- 近 7 天评论趋势：Canvas 折线图（带描线动画 + 数据点） ---------- */
  (function wan_draw_trend() {
    const canvas = document.getElementById("wa_canvas_trend");
    const dpr = window.devicePixelRatio || 1;
    const w = 640, h = 300;
    canvas.style.width = w + "px"; canvas.style.height = h + "px";
    canvas.width = w * dpr; canvas.height = h * dpr;
    const ctx = canvas.getContext("2d"); ctx.scale(dpr, dpr);
    const pad = { l: 40, r: 16, t: 16, b: 36 };
    const labels = s.reviewTrend.map(t => t.date.slice(5));
    const values = s.reviewTrend.map(t => t.count);
    const max = Math.max(...values, 1) * 1.3;
    const px = i => pad.l + (w - pad.l - pad.r) * (i / (labels.length - 1));
    const py = v => h - pad.b - (v / max) * (h - pad.t - pad.b);
    /* hover 提示 */
    canvas.addEventListener("mousemove", e => {
      const rect = canvas.getBoundingClientRect();
      const x = (e.clientX - rect.left) * (w / rect.width);
      const idx = Math.round((x - pad.l) / ((w - pad.l - pad.r) / (labels.length - 1)));
      wan_tip = (idx >= 0 && idx < labels.length) ? idx : -1;
      draw(1);
    });
    canvas.addEventListener("mouseleave", () => { wan_tip = -1; draw(1); });
    let wan_tip = -1;
    function draw(progress) {
      ctx.clearRect(0, 0, w, h);
      ctx.strokeStyle = "#edf2ee"; ctx.fillStyle = "#9aa5a0"; ctx.font = "11px sans-serif"; ctx.textAlign = "right";
      for (let i = 0; i <= 4; i++) {
        const y = pad.t + (h - pad.t - pad.b) * i / 4;
        ctx.beginPath(); ctx.moveTo(pad.l, y); ctx.lineTo(w - pad.r, y); ctx.stroke();
        ctx.fillText(Math.round(max * (1 - i / 4)), pad.l - 7, y + 4);
      }
      const n = (labels.length - 1) * progress;
      const full = Math.floor(n);
      /* 渐变面积 */
      ctx.beginPath(); ctx.moveTo(px(0), h - pad.b);
      for (let i = 0; i <= full; i++) ctx.lineTo(px(i), py(values[i]));
      if (full < labels.length - 1) {
        const t = n - full;
        ctx.lineTo(px(full) + (px(full + 1) - px(full)) * t, py(values[full]) + (py(values[full + 1]) - py(values[full])) * t);
      }
      ctx.lineTo(px(full), h - pad.b); ctx.closePath();
      const g = ctx.createLinearGradient(0, pad.t, 0, h - pad.b);
      g.addColorStop(0, "rgba(0,181,29,.25)"); g.addColorStop(1, "rgba(0,181,29,.02)");
      ctx.fillStyle = g; ctx.fill();
      /* 线 */
      ctx.beginPath(); ctx.moveTo(px(0), py(values[0]));
      for (let i = 1; i <= full; i++) ctx.lineTo(px(i), py(values[i]));
      if (full < labels.length - 1) {
        const t = n - full;
        ctx.lineTo(px(full) + (px(full + 1) - px(full)) * t, py(values[full]) + (py(values[full + 1]) - py(values[full])) * t);
      }
      ctx.strokeStyle = "#00b51d"; ctx.lineWidth = 2.5; ctx.lineJoin = "round"; ctx.stroke();
      /* 点 + 悬停放大 + 数值 */
      for (let i = 0; i <= Math.min(full, labels.length - 1); i++) {
        const hot = i === wan_tip;
        ctx.beginPath(); ctx.arc(px(i), py(values[i]), hot ? 6.5 : 4.5, 0, Math.PI * 2);
        ctx.fillStyle = hot ? "#00b51d" : "#fff"; ctx.fill();
        ctx.strokeStyle = "#00b51d"; ctx.lineWidth = 2; ctx.stroke();
        if (hot) {
          ctx.fillStyle = "rgba(39,44,42,.9)"; ctx.beginPath();
          ctx.roundRect(px(i) - 34, py(values[i]) - 34, 68, 24, 6); ctx.fill();
          ctx.fillStyle = "#fff"; ctx.textAlign = "center"; ctx.font = "11.5px sans-serif";
          ctx.fillText(`${labels[i]} · ${values[i]}条`, px(i), py(values[i]) - 18);
        }
        ctx.fillStyle = "#6b7570"; ctx.textAlign = "center"; ctx.font = "11px sans-serif";
        ctx.fillText(labels[i], px(i), h - pad.b + 20);
      }
    }
    const start = performance.now();
    const tick = now => { const p = Math.min(1, (now - start) / 1200); draw(1 - Math.pow(1 - p, 3)); if (p < 1) requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
  })();

  /* ---------- 类型占比：环形图（扫描动画） ---------- */
  (function wan_draw_genre() {
    const canvas = document.getElementById("wa_canvas_genre");
    const dpr = window.devicePixelRatio || 1;
    const w = 380, h = 300;
    canvas.style.width = w + "px"; canvas.style.height = h + "px";
    canvas.width = w * dpr; canvas.height = h * dpr;
    const ctx = canvas.getContext("2d"); ctx.scale(dpr, dpr);
    const colors = ["#00b51d", "#5b8def", "#f5a623", "#a06ee1", "#37c4a3", "#ff7a9e", "#7fc8f5", "#9ecf5a"];
    const cx = 130, cy = h / 2, r = 92;
    const total = s.genreDist.reduce((a, e) => a + e[1], 0);
    let ang = -Math.PI / 2;
    const slices = s.genreDist.map((e, i) => {
      const a = e[1] / total * Math.PI * 2;
      const sl = { from: ang, to: ang + a, color: colors[i % colors.length], label: e[0], val: e[1] };
      ang += a; return sl;
    });
    const start = performance.now();
    const tick = now => {
      const p = Math.min(1, (now - start) / 1000);
      ctx.clearRect(0, 0, w, h);
      const prog = 1 - Math.pow(1 - p, 3);
      slices.forEach(sl => {
        ctx.beginPath(); ctx.moveTo(cx, cy);
        ctx.arc(cx, cy, r, sl.from, sl.from + (sl.to - sl.from) * prog);
        ctx.closePath(); ctx.fillStyle = sl.color; ctx.fill();
      });
      ctx.beginPath(); ctx.arc(cx, cy, r * 0.58, 0, Math.PI * 2); ctx.fillStyle = "#fff"; ctx.fill();
      ctx.fillStyle = "#272c2a"; ctx.textAlign = "center"; ctx.font = "bold 22px sans-serif";
      ctx.fillText(total, cx, cy + 2);
      ctx.font = "11px sans-serif"; ctx.fillStyle = "#9aa5a0";
      ctx.fillText("类型标签", cx, cy + 22);
      slices.forEach((sl, i) => {
        if (i > 7) return;
        const y = 52 + i * 24;
        ctx.fillStyle = sl.color; ctx.beginPath(); ctx.roundRect(246, y - 7, 12, 12, 3); ctx.fill();
        ctx.fillStyle = "#3d453f"; ctx.textAlign = "left"; ctx.font = "12px sans-serif";
        ctx.fillText(`${sl.label} ${sl.val}`, 264, y + 3);
      });
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  })();

  /* ---------- 最新评论表 ---------- */
  document.getElementById("wa_recent_reviews").innerHTML = s.recentReviews.map(r => `
    <tr>
      <td><b>${wan_escape(r.username)}</b></td>
      <td>${wan_escape(r.movie_title || "--")}</td>
      <td class="wa_score">${Number(r.rating).toFixed(1)}</td>
      <td style="max-width:420px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:#6b7570">${wan_escape(r.content)}</td>
      <td style="color:#9aa5a0;font-size:12.5px">${wan_escape(r.created_at)}</td>
    </tr>`).join("");
})();
