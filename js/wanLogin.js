/* ============================================================================
 * 文件名：wanLogin.js（登录页脚本）
 * 项目：菜鸟驿站（模仿与制作）—— 高级网页设计I 三级项目
 * 作者：万逸泽   学号：24001010412   班级：24004
 * 时间：2026-12-07
 * 效果：表单校验（blur 实时校验 + submit 整体校验）、登录请求、token 存储
 * ==========================================================================*/
(function () {
  'use strict';

  const form = document.getElementById('wanLoginForm');
  const username = document.getElementById('wanUsername');
  const password = document.getElementById('wanPassword');
  const btn = document.getElementById('wanLoginBtn');

  const WAN_RE_USER = /^[a-zA-Z][a-zA-Z0-9_]{3,19}$/;

  function wanValidateUser() {
    const v = username.value.trim();
    if (!v) { wan.setError(username, '请输入用户名'); return false; }
    if (!WAN_RE_USER.test(v)) { wan.setError(username, '用户名需字母开头，4-20 位字母数字下划线'); return false; }
    wan.setError(username, '');
    return true;
  }

  function wanValidatePwd() {
    const v = password.value;
    if (!v) { wan.setError(password, '请输入密码'); return false; }
    if (v.length < 6) { wan.setError(password, '密码长度不少于 6 位'); return false; }
    wan.setError(password, '');
    return true;
  }

  username.addEventListener('blur', wanValidateUser);
  password.addEventListener('blur', wanValidatePwd);
  username.addEventListener('input', () => wan.setError(username, ''));
  password.addEventListener('input', () => wan.setError(password, ''));

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!wanValidateUser() || !wanValidatePwd()) return;

    btn.disabled = true;
    btn.innerHTML = '<span class="wan-spinner" style="border-color:rgba(255,255,255,.4);border-top-color:#fff"></span>登录中…';
    try {
      const data = await wan.request('api/auth/login', {
        method: 'POST',
        body: { username: username.value.trim(), password: password.value }
      });
      wan.saveLogin(data.token, data.user);
      wan.toast('登录成功，正在跳转', 'success');
      const redirect = wan.query('redirect');
      setTimeout(() => {
        if (redirect && redirect.startsWith('/')) {
          window.location.href = redirect;
        } else if (data.user.wan_role === 'admin') {
          window.location.href = 'admin/index.html';
        } else {
          window.location.href = 'profile.html';
        }
      }, 600);
    } catch (err) {
      wan.toast(err.message, 'error');
      btn.disabled = false;
      btn.innerHTML = '<i class="ri-login-circle-line"></i>立即登录';
    }
  });
})();
