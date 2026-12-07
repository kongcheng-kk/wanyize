/* ============================================================================
 * 文件名：wanLlmRoutes.js（大模型调用：AI 驿站客服）
 * 项目：菜鸟驿站（模仿与制作）—— 高级网页设计I 三级项目
 * 作者：万逸泽   学号：24001010412   班级：24004
 * 时间：2026-12-07
 * 说明：密钥只保存在后端 .env，绝不下发到前端；前端只调用 /api/llm/chat
 * 接口：GET  /api/llm/status   查询大模型是否已配置
 *       POST /api/llm/chat     智能客服问答（把用户包裹数据作为上下文注入提示词）
 * 配置：.env 中 WAN_LLM_BASE_URL / WAN_LLM_API_KEY / WAN_LLM_MODEL
 * ==========================================================================*/
const express = require('express');
const { wanDb, wanOk, wanFail } = require('../db');
const { wanOptionalAuth } = require('../middleware/wanAuth');

const router = express.Router();
router.use(wanOptionalAuth);   // 登录用户可获得个人包裹上下文，未登录也能提问

const WAN_LLM_BASE_URL = (process.env.WAN_LLM_BASE_URL || '').replace(/\/+$/, '');
const WAN_LLM_API_KEY = (process.env.WAN_LLM_API_KEY || '').trim();
const WAN_LLM_MODEL = process.env.WAN_LLM_MODEL || 'qwen-plus';

/** 只有填了真实密钥才算"已配置"，占位文字视为未配置，避免前端拿到 502 */
const WAN_LLM_READY = Boolean(
  WAN_LLM_BASE_URL &&
  WAN_LLM_API_KEY.length >= 8 &&
  !/(在这里填写|请填写|your[_-]?api[_-]?key|sk-xxx)/i.test(WAN_LLM_API_KEY)
);

const WAN_SYSTEM_PROMPT = `你是"菜鸟驿站"的在线客服助手，名字叫"驿站小二"。
你的职责：回答用户关于快递代收、取件、寄件、包裹存放、驿站营业时间等问题。
回答要求：
1. 用简洁友好的中文口语回答，控制在 200 字以内；
2. 只依据下方提供的"驿站实时数据"作答，数据里没有的信息不要编造；
3. 涉及具体包裹时，请给出运单号、取件码和货架号；
4. 无法回答时，引导用户拨打驿站服务电话 0411-8888-0412。`;

/** 把用户相关包裹整理成上下文文本 */
function wanBuildContext(req) {
  const user = req.wanUser;
  const lines = [];
  lines.push('【驿站实时数据】');
  lines.push('驿站地址：辽宁省大连市甘井子区软件园路 8 号一楼；营业时间：08:00-21:00；服务电话：0411-8888-0412');

  const companies = wanDb.prepare('SELECT wan_name, wan_phone FROM wan_company ORDER BY wan_sort').all();
  lines.push('合作快递公司：' + companies.map((c) => `${c.wan_name}(${c.wan_phone})`).join('、'));

  const statusCount = wanDb.prepare(
    'SELECT wan_status, COUNT(*) AS c FROM wan_parcel GROUP BY wan_status'
  ).all();
  const label = { pending: '待取件', picked: '已取件', shipping: '派送中', returning: '退回中' };
  lines.push('当前在库包裹状态统计：' + statusCount.map((s) => `${label[s.wan_status] || s.wan_status} ${s.c} 件`).join('，'));

  if (user) {
    const mine = wanDb.prepare(
      `SELECT p.wan_tracking_no, p.wan_receiver_name, p.wan_pickup_code, p.wan_cabinet, p.wan_status,
              p.wan_in_time, c.wan_name AS wan_company_name
       FROM wan_parcel p LEFT JOIN wan_company c ON c.wan_id = p.wan_company_id
       WHERE p.wan_user_id = ? ORDER BY p.wan_in_time DESC LIMIT 6`
    ).all(user.wan_id);
    if (mine.length) {
      lines.push(`当前用户：${user.wan_realname || user.wan_username}，其最近包裹：`);
      mine.forEach((p) => {
        lines.push(`- 运单号 ${p.wan_tracking_no}（${p.wan_company_name}），状态 ${label[p.wan_status] || p.wan_status}，` +
          `取件码 ${p.wan_pickup_code || '暂无'}，货架 ${p.wan_cabinet}，入库时间 ${p.wan_in_time}`);
      });
    } else {
      lines.push(`当前用户：${user.wan_realname || user.wan_username}，暂无包裹记录。`);
    }
  } else {
    lines.push('当前用户未登录，无法查询其个人包裹。');
  }
  return lines.join('\n');
}

/** 是否已配置 */
router.get('/status', (req, res) => {
  return wanOk(res, {
    configured: WAN_LLM_READY,
    model: WAN_LLM_MODEL,
    baseUrl: WAN_LLM_BASE_URL ? WAN_LLM_BASE_URL.replace(/^(https?:\/\/[^/]+).*$/, '$1') : ''
  });
});

/** 智能客服问答 */
router.post('/chat', async (req, res) => {
  const { question, history } = req.body || {};
  const q = String(question || '').trim();
  if (!q) return wanFail(res, 400, '请输入你要咨询的问题');
  if (q.length > 200) return wanFail(res, 400, '问题长度请控制在 200 字以内');

  if (!WAN_LLM_READY) {
    return wanFail(res, 503, '大模型尚未配置：请在 backend/.env 中填写 WAN_LLM_BASE_URL、WAN_LLM_API_KEY、WAN_LLM_MODEL');
  }

  const messages = [{ role: 'system', content: `${WAN_SYSTEM_PROMPT}\n\n${wanBuildContext(req)}` }];
  if (Array.isArray(history)) {
    history.slice(-6).forEach((m) => {
      if (m && (m.role === 'user' || m.role === 'assistant') && m.content) {
        messages.push({ role: m.role, content: String(m.content).slice(0, 500) });
      }
    });
  }
  messages.push({ role: 'user', content: q });

  try {
    const resp = await fetch(`${WAN_LLM_BASE_URL}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${WAN_LLM_API_KEY}`
      },
      body: JSON.stringify({
        model: WAN_LLM_MODEL,
        messages,
        temperature: 0.6,
        max_tokens: 600
      })
    });
    const text = await resp.text();
    if (!resp.ok) {
      return wanFail(res, 502, `大模型调用失败（HTTP ${resp.status}）：${text.slice(0, 200)}`);
    }
    const data = JSON.parse(text);
    const answer = data?.choices?.[0]?.message?.content || '';
    if (!answer) return wanFail(res, 502, '大模型返回内容为空');

    return wanOk(res, {
      answer,
      model: data.model || WAN_LLM_MODEL,
      usage: data.usage || null
    });
  } catch (e) {
    return wanFail(res, 502, `大模型调用异常：${e.message}`);
  }
});

module.exports = router;
