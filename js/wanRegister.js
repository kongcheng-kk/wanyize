/* ============================================================================
 * 文件名：wanRegister.js（注册页脚本）
 * 项目：菜鸟驿站（模仿与制作）—— 高级网页设计I 三级项目
 * 作者：万逸泽   学号：24001010412   班级：24004
 * 时间：2026-12-07
 * 效果：正则表单校验（用户名 / 手机号 / 邮箱 / 密码强度 / 确认密码）、注册请求
 * ==========================================================================*/
(function () {
  'use strict';

  const form = document.getElementById('wanRegisterForm');
  const btn = document.getElementById('wanRegisterBtn');
  const f = {
    username: document.getElementById('wanUsername'),
    realname: document.getElementById('wanRealname'),
    phone: document.getElementById('wanPhone'),
    email: document.getElementById('wanEmail'),
    password: document.getElementById('wanPassword'),
    password2: document.getElementById('wanPassword2'),
    agree: document.getElementById('wanAgree')
  };

  const WAN_RE_USER = /^[a-zA-Z][a-zA-Z0-9_]{3,19}$/;
  const WAN_RE_PHONE = /^1[3-9]\d{9}$/;
  const WAN_RE_EMAIL = /^[\w.\-]+@[\w\-]+(\.[\w\-]+)+$/;

  const rules = {
    username() {
      const v = f.username.value.trim();
      if (!v) return '请输入用户名';
      if (!WAN_RE_USER.test(v)) return '用户名需字母开头，4-20 位字母数字下划线';
      return '';
    },
    phone() {
      const v = f.phone.value.trim();
      if (!v) return '请输入手机号';
      if (!WAN_RE_PHONE.test(v)) return '请输入正确的 11 位手机号';
      return '';
    },
    email() {
      const v = f.email.value.trim();
      if (v && !WAN_RE_EMAIL.test(v)) return '邮箱格式不正确';
      return '';
    },
    password() {
      const v = f.password.value;
      if (!v) return '请输入密码';
      if (v.length < 6) return '密码长度不少于 6 位';
      if (!/[a-zA-Z]/.test(v) || !/\d/.test(v)) return '密码需同时包含字母和数字';
      return '';
    },
    password2() {
      if (!f.password2.value) return '请再次输入密码';
      if (f.password2.value !== f.password.value) return '两次输入的密码不一致';
      return '';
    }
  };

  Object.keys(rules).forEach((key) => {
    f[key].addEventListener('blur', () => wan.setError(f[key], rules[key]()));
    f[key].addEventListener('input', () => wan.setError(f[key], ''));
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    let ok = true;
    Object.keys(rules).forEach((key) => {
      const msg = rules[key]();
      wan.setError(f[key], msg);
      if (msg) ok = false;
    });
    const agreeItem = f.agree.closest('.wan-form-item');
    if (!f.agree.checked) {
      agreeItem.classList.add('wan-has-error');
      agreeItem.querySelector('.wan-form-error').textContent = '请先阅读并同意服务协议';
      ok = false;
    } else {
      agreeItem.classList.remove('wan-has-error');
      agreeItem.querySelector('.wan-form-error').textContent = '';
    }
    if (!ok) return;

    btn.disabled = true;
    btn.innerHTML = '<span class="wan-spinner" style="border-color:rgba(255,255,255,.4);border-top-color:#fff"></span>提交中…';
    try {
      const data = await wan.request('api/auth/register', {
        method: 'POST',
        body: {
          username: f.username.value.trim(),
          realname: f.realname.value.trim(),
          phone: f.phone.value.trim(),
          email: f.email.value.trim(),
          password: f.password.value
        }
      });
      wan.saveLogin(data.token, data.user);
      wan.toast('注册成功，已自动登录', 'success');
      setTimeout(() => { window.location.href = 'profile.html'; }, 800);
    } catch (err) {
      wan.toast(err.message, 'error');
      btn.disabled = false;
      btn.innerHTML = '<i class="ri-user-add-line"></i>立即注册';
    }
  });
})();
