/* ============================================================================
 * 文件名：wanAbout.js（关于驿站页脚本）
 * 项目：菜鸟驿站（模仿与制作）—— 高级网页设计I 三级项目
 * 作者：万逸泽   学号：24001010412   班级：24004
 * 时间：2026-12-07
 * 效果：手风琴折叠面板、数字滚动动画
 * ==========================================================================*/
(function () {
  'use strict';

  /* ------------------------------ 手风琴 ------------------------------ */
  function wanInitAccordion() {
    const faq = document.getElementById('wanFaq');
    if (!faq) return;
    faq.querySelectorAll('.wan-accordion-head').forEach((head) => {
      head.addEventListener('click', () => {
        const body = head.nextElementSibling;
        const isOpen = head.classList.contains('wan-open');
        faq.querySelectorAll('.wan-accordion-head').forEach((h) => {
          h.classList.remove('wan-open');
          h.nextElementSibling.style.maxHeight = '0px';
        });
        if (!isOpen) {
          head.classList.add('wan-open');
          body.style.maxHeight = `${body.scrollHeight}px`;
        }
      });
    });
    const first = faq.querySelector('.wan-accordion-head');
    if (first) first.click();
  }

  /* ------------------------------ 数字滚动 ------------------------------ */
  function wanCountUp(el) {
    const target = Number(el.dataset.target) || 0;
    const duration = 1600;
    const start = performance.now();
    function tick(now) {
      const p = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(target * eased).toLocaleString('zh-CN');
      if (p < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  /* 进入视口时触发数字滚动 */
  function wanInitCountUp() {
    const els = document.querySelectorAll('.wan-countup');
    if (!('IntersectionObserver' in window)) {
      els.forEach(wanCountUp);
      return;
    }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          wanCountUp(entry.target);
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.4 });
    els.forEach((el) => io.observe(el));
  }

  document.addEventListener('DOMContentLoaded', () => {
    wanInitAccordion();
    wanInitCountUp();
  });
})();
