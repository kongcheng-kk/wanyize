/* 万逸泽的电影 —— 登录页：表单实时校验 + 登录态写入本地存储 */
"use strict";

document.addEventListener("DOMContentLoaded", () => {
  const wan_name = document.getElementById("wan_login_name");
  const wan_pw = document.getElementById("wan_login_pw");
  const wan_msg_name = document.getElementById("wan_msg_name");
  const wan_msg_pw = document.getElementById("wan_msg_pw");

  /* 实时校验（input / blur 双触发） */
  const wan_check_name = () => {
    const v = wan_name.value.trim();
    if (!v) { wan_msg_name.textContent = "用户名不能为空"; wan_name.classList.add("wan_invalid"); return false; }
    if (v.length < 3) { wan_msg_name.textContent = "用户名至少 3 个字符"; wan_name.classList.add("wan_invalid"); return false; }
    wan_msg_name.textContent = ""; wan_name.classList.remove("wan_invalid"); return true;
  };
  const wan_check_pw = () => {
    const v = wan_pw.value;
    if (!v) { wan_msg_pw.textContent = "密码不能为空"; wan_pw.classList.add("wan_invalid"); return false; }
    if (v.length < 6) { wan_msg_pw.textContent = "密码至少 6 位"; wan_pw.classList.add("wan_invalid"); return false; }
    wan_msg_pw.textContent = ""; wan_pw.classList.remove("wan_invalid"); return true;
  };
  [wan_name, wan_pw].forEach(el => {
    el.addEventListener("input", () => { el.classList.remove("wan_invalid"); });
    el.addEventListener("blur", () => { el === wan_name ? wan_check_name() : wan_check_pw(); });
  });

  document.getElementById("wan_login_form").addEventListener("submit", async e => {
    e.preventDefault();
    const ok1 = wan_check_name(), ok2 = wan_check_pw();
    if (!ok1 || !ok2) return;
    const wan_res = await wan_request("/auth/login", { method: "POST", body: { username: wan_name.value.trim(), password: wan_pw.value } });
    if (wan_res.code !== 0) {
      wan_msg_pw.textContent = wan_res.message || "登录失败";
      wan_pw.classList.add("wan_invalid");
      wan_toast(wan_res.message, "error");
      return;
    }
    wan_store.set("wan_token", wan_res.data.token);
    wan_toast(`欢迎回来，${wan_res.data.username}`);
    setTimeout(() => location.href = "index.html", 800);
  });
});
