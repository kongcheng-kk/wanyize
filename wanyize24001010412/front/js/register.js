/* 万逸泽的电影 —— 注册页：用户名 / 密码强度 / 确认密码三重校验 */
"use strict";

document.addEventListener("DOMContentLoaded", () => {
  const wan_name = document.getElementById("wan_reg_name");
  const wan_pw = document.getElementById("wan_reg_pw");
  const wan_pw2 = document.getElementById("wan_reg_pw2");
  const wan_msg_name = document.getElementById("wan_msg_name");
  const wan_msg_pw = document.getElementById("wan_msg_pw");
  const wan_msg_pw2 = document.getElementById("wan_msg_pw2");
  const wan_strength = document.getElementById("wan_pw_strength");

  const NAME_RE = /^[a-zA-Z0-9_\u4e00-\u9fa5]{3,16}$/;
  const wan_check_name = () => {
    const v = wan_name.value.trim();
    if (!v) { wan_msg_name.textContent = "用户名不能为空"; wan_name.classList.add("wan_invalid"); return false; }
    if (!NAME_RE.test(v)) { wan_msg_name.textContent = "3-16 位字母、数字、下划线或中文"; wan_name.classList.add("wan_invalid"); return false; }
    wan_msg_name.textContent = "✓ 用户名格式正确"; wan_msg_name.classList.add("wan_ok"); wan_name.classList.remove("wan_invalid"); return true;
  };

  /* 密码强度：弱 / 中 / 强（实时变色） */
  const wan_pw_level = v => {
    let score = 0;
    if (v.length >= 6) score++;
    if (v.length >= 10) score++;
    if (/[a-zA-Z]/.test(v) && /\d/.test(v)) score++;
    if (/[^a-zA-Z0-9]/.test(v)) score++;
    return Math.min(3, score - 1);   // 0弱 1中 2强
  };
  const wan_check_pw = () => {
    const v = wan_pw.value;
    [...wan_strength.children].forEach(i => i.className = "");
    if (!v) { wan_msg_pw.textContent = "密码不能为空"; wan_pw.classList.add("wan_invalid"); return false; }
    if (v.length < 6) { wan_msg_pw.textContent = "密码至少 6 位"; wan_pw.classList.add("wan_invalid"); return false; }
    const level = wan_pw_level(v);
    if (level >= 0) wan_strength.children[0].className = "wan_s1";
    if (level >= 1) wan_strength.children[1].className = "wan_s2";
    if (level >= 2) wan_strength.children[2].className = "wan_s3";
    wan_msg_pw.textContent = level === 0 ? "密码强度：弱" : level === 1 ? "密码强度：中" : "密码强度：强";
    wan_msg_pw.classList.add("wan_ok");
    wan_pw.classList.remove("wan_invalid");
    return true;
  };
  const wan_check_pw2 = () => {
    if (!wan_pw2.value) { wan_msg_pw2.textContent = "请再次输入密码"; wan_pw2.classList.add("wan_invalid"); return false; }
    if (wan_pw2.value !== wan_pw.value) { wan_msg_pw2.textContent = "两次输入的密码不一致"; wan_pw2.classList.add("wan_invalid"); return false; }
    wan_msg_pw2.textContent = "✓ 两次密码一致"; wan_msg_pw2.classList.add("wan_ok"); wan_pw2.classList.remove("wan_invalid");
    return true;
  };

  wan_name.addEventListener("blur", wan_check_name);
  wan_pw.addEventListener("input", wan_check_pw);
  wan_pw.addEventListener("blur", () => { wan_check_pw(); if (wan_pw2.value) wan_check_pw2(); });
  wan_pw2.addEventListener("blur", wan_check_pw2);
  wan_pw2.addEventListener("input", () => wan_pw2.classList.remove("wan_invalid"));
  [wan_name, wan_pw].forEach(el => el.addEventListener("input", () => el.classList.remove("wan_invalid")));

  document.getElementById("wan_reg_form").addEventListener("submit", async e => {
    e.preventDefault();
    [wan_msg_name, wan_msg_pw, wan_msg_pw2].forEach(m => m.classList.remove("wan_ok"));
    const ok = [wan_check_name(), wan_check_pw(), wan_check_pw2()].every(Boolean);
    if (!ok) { wan_toast("请先修正表单错误", "error"); return; }
    const wan_res = await wan_request("/auth/register", {
      method: "POST", body: { username: wan_name.value.trim(), password: wan_pw.value }
    });
    if (wan_res.code !== 0) {
      wan_msg_name.textContent = wan_res.message || "注册失败";
      wan_toast(wan_res.message, "error");
      return;
    }
    wan_store.set("wan_token", wan_res.data.token);     // 注册即登录
    wan_toast(`注册成功，欢迎加入，${wan_res.data.username}`);
    setTimeout(() => location.href = "index.html", 900);
  });
});
