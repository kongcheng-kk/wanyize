/* ============================================================================
 * 文件名：wanAi.js（AI 客服页脚本）
 * 项目：菜鸟驿站（模仿与制作）—— 高级网页设计I 三级项目
 * 作者：万逸泽   学号：24001010412   班级：24004
 * 时间：2026-12-07
 * 说明：调用后端 /api/llm/chat 接口，由后端携带密钥请求大模型，前端不接触密钥
 * 效果：聊天消息渲染、输入发送、正在输入动画、常见问题快捷提问
 * ==========================================================================*/
(function () {
  'use strict';

  const listEl = document.getElementById('wanChatList');
  const inputEl = document.getElementById('wanChatInput');
  const sendBtn = document.getElementById('wanChatSend');
  const statusEl = document.getElementById('wanLlmStatus');
  const HISTORY_KEY = 'wan_station_ai_history';

  let wanHistory = [];
  let wanSending = false;

  function wanScrollBottom() {
    listEl.scrollTop = listEl.scrollHeight;
  }

  function wanBubble(role, text) {
    const isUser = role === 'user';
    const avatar = isUser
      ? (wan.getUser() ? String(wan.getUser().wan_realname || wan.getUser().wan_username).slice(0, 1) : '我')
      : '<i class="ri-robot-2-line"></i>';
    return `
      <div class="wan-msg ${isUser ? 'wan-msg-user' : 'wan-msg-ai'}">
        <span class="wan-avatar">${wan.escape(avatar)}</span>
        <div class="wan-msg-bubble">${wan.escape(text)}</div>
      </div>`;
  }

  function wanAppend(role, text) {
    listEl.insertAdjacentHTML('beforeend', wanBubble(role, text));
    wanScrollBottom();
  }

  function wanSaveHistory() {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(wanHistory.slice(-20)));
  }

  function wanLoadHistory() {
    try {
      wanHistory = JSON.parse(localStorage.getItem(HISTORY_KEY) || '[]');
    } catch (e) {
      wanHistory = [];
    }
    if (!wanHistory.length) {
      listEl.innerHTML = wanBubble('assistant', '你好，我是驿站小二。请问有什么可以帮到你？你可以直接问我"我的包裹在哪里"或者"取件码丢了怎么办"。');
      return;
    }
    listEl.innerHTML = wanHistory.map((m) => wanBubble(m.role, m.content)).join('');
    wanScrollBottom();
  }

  /* ------------------------------ 检测模型配置 ------------------------------ */
  async function wanCheckStatus() {
    try {
      const data = await wan.request('api/llm/status');
      if (data.configured) {
        statusEl.textContent = `在线 · 模型 ${data.model}`;
        statusEl.style.color = 'var(--wan-green-dark)';
      } else {
        statusEl.textContent = '未配置大模型密钥';
        statusEl.style.color = 'var(--wan-red)';
      }
    } catch (e) {
      statusEl.textContent = '服务异常';
      statusEl.style.color = 'var(--wan-red)';
    }
  }

  /* ------------------------------ 发送消息 ------------------------------ */
  async function wanSend() {
    const q = inputEl.value.trim();
    if (!q || wanSending) return;
    if (q.length > 200) {
      wan.toast('问题长度请控制在 200 字以内', 'info');
      return;
    }

    wanSending = true;
    sendBtn.disabled = true;
    wanAppend('user', q);
    inputEl.value = '';

    const loadingId = 'wanTyping';
    listEl.insertAdjacentHTML('beforeend', `
      <div class="wan-msg wan-msg-ai" id="${loadingId}">
        <span class="wan-avatar"><i class="ri-robot-2-line"></i></span>
        <div class="wan-msg-bubble"><span class="wan-typing"><i></i><i></i><i></i></span></div>
      </div>`);
    wanScrollBottom();

    try {
      const data = await wan.request('api/llm/chat', {
        method: 'POST',
        body: { question: q, history: wanHistory.slice(-6) }
      });
      document.getElementById(loadingId).remove();
      wanAppend('assistant', data.answer);
      wanHistory.push({ role: 'user', content: q });
      wanHistory.push({ role: 'assistant', content: data.answer });
      wanSaveHistory();
    } catch (e) {
      document.getElementById(loadingId).remove();
      wanAppend('assistant', `抱歉，暂时无法回答：${e.message}`);
    } finally {
      wanSending = false;
      sendBtn.disabled = false;
      inputEl.focus();
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    wanLoadHistory();
    wanCheckStatus();

    sendBtn.addEventListener('click', wanSend);
    inputEl.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') wanSend();
    });
    document.querySelectorAll('.wan-qa-chip').forEach((chip) => {
      chip.addEventListener('click', () => {
        inputEl.value = chip.textContent.trim();
        wanSend();
      });
    });
    document.getElementById('wanChatClear').addEventListener('click', () => {
      wanHistory = [];
      localStorage.removeItem(HISTORY_KEY);
      listEl.innerHTML = '';
      wanAppend('assistant', '对话已清空。有什么可以帮到你？');
    });
  });
})();
