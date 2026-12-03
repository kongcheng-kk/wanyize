/**
 * 万逸泽的电影 —— 鉴权工具
 * 1. 密码加密：node:crypto scrypt + 随机盐
 * 2. Token：手写 JWT（HMAC-SHA256 签名），不依赖第三方库
 */
"use strict";
const crypto = require("node:crypto");

const WAN_SECRET = "wanyize24001010412_movie_secret";   // 签名密钥（含姓名拼音+学号）
const WAN_TOKEN_EXP = 7 * 24 * 3600;                     // 7 天有效期（秒）

/* ---------- 密码：scrypt 加盐哈希，格式 salt:hash ---------- */
function wan_hash_password(wan_plain) {
  const wan_salt = crypto.randomBytes(16).toString("hex");
  const wan_hash = crypto.scryptSync(String(wan_plain), wan_salt, 32).toString("hex");
  return `${wan_salt}:${wan_hash}`;
}
function wan_verify_password(wan_plain, wan_stored) {
  if (!wan_stored || !wan_stored.includes(":")) return false;
  const [wan_salt, wan_hash] = wan_stored.split(":");
  const wan_calc = crypto.scryptSync(String(wan_plain), wan_salt, 32).toString("hex");
  try {
    return crypto.timingSafeEqual(Buffer.from(wan_hash, "hex"), Buffer.from(wan_calc, "hex"));
  } catch (e) { return false; }
}

/* ---------- Token：header.payload.signature（base64url + HMAC-SHA256） ---------- */
function wan_b64url(wan_buf) {
  return Buffer.from(wan_buf).toString("base64").replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function wan_sign_token(wan_payload) {
  const wan_head = wan_b64url(JSON.stringify({ alg: "HS256", typ: "JWT" }));
  const wan_body = wan_b64url(JSON.stringify({
    ...wan_payload, iat: Math.floor(Date.now() / 1000), exp: Math.floor(Date.now() / 1000) + WAN_TOKEN_EXP
  }));
  const wan_sig = wan_b64url(crypto.createHmac("sha256", WAN_SECRET).update(`${wan_head}.${wan_body}`).digest());
  return `${wan_head}.${wan_body}.${wan_sig}`;
}
function wan_verify_token(wan_token) {
  if (!wan_token || typeof wan_token !== "string") return null;
  const wan_parts = wan_token.split(".");
  if (wan_parts.length !== 3) return null;
  const [wan_head, wan_body, wan_sig] = wan_parts;
  const wan_expect = wan_b64url(crypto.createHmac("sha256", WAN_SECRET).update(`${wan_head}.${wan_body}`).digest());
  if (wan_expect !== wan_sig) return null;                       // 签名不符
  try {
    const wan_payload = JSON.parse(Buffer.from(wan_body.replace(/-/g, "+").replace(/_/g, "/"), "base64").toString());
    if (wan_payload.exp && wan_payload.exp < Math.floor(Date.now() / 1000)) return null;  // 已过期
    return wan_payload;
  } catch (e) { return null; }
}

/* ---------- Express 中间件：解析 Authorization Bearer ---------- */
function wan_require_user(req, res, next) {
  const wan_auth = req.headers.authorization || "";
  const wan_payload = wan_verify_token(wan_auth.replace(/^Bearer\s+/i, ""));
  if (!wan_payload || wan_payload.role !== "user") {
    return res.status(401).json({ code: 401, message: "未登录或登录已过期", data: null });
  }
  req.wan_user = wan_payload;
  next();
}
function wan_require_admin(req, res, next) {
  const wan_auth = req.headers.authorization || "";
  const wan_payload = wan_verify_token(wan_auth.replace(/^Bearer\s+/i, ""));
  if (!wan_payload || wan_payload.role !== "admin") {
    return res.status(401).json({ code: 401, message: "未登录或无管理员权限", data: null });
  }
  req.wan_admin = wan_payload;
  next();
}

module.exports = { wan_hash_password, wan_verify_password, wan_sign_token, wan_verify_token, wan_require_user, wan_require_admin };
