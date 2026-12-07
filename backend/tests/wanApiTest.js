/* ============================================================================
 * 文件名：wanApiTest.js（接口自测脚本）
 * 项目：菜鸟驿站（模仿与制作）—— 高级网页设计I 三级项目
 * 作者：万逸泽   学号：24001010412   班级：24004
 * 时间：2026-12-07
 * 用法：先 npm start，再 npm test（或 node tests/wanApiTest.js）
 * 产出：docs/wan-api-test-log.md（可作为接口测试佐证）
 * ==========================================================================*/
const fs = require('fs');
const path = require('path');

const BASE = process.env.WAN_TEST_BASE || 'http://localhost:3000';
const lines = [];
let pass = 0;
let fail = 0;

function log(s) { lines.push(s); console.log(s); }

async function call(method, url, body, token) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  const resp = await fetch(BASE + url, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined
  });
  const data = await resp.json().catch(() => ({}));
  return { status: resp.status, data };
}

async function step(title, method, url, body, token, expectCode) {
  const { status, data } = await call(method, url, body, token);
  const ok = expectCode === undefined ? data.code === 0 : data.code === expectCode;
  if (ok) pass++; else fail++;
  log(`### ${title}`);
  log(`- 请求：\`${method} ${url}\``);
  if (body) log(`- 请求体：\`${JSON.stringify(body)}\``);
  if (token) log('- 请求头：`Authorization: Bearer <token>`');
  log(`- HTTP 状态码：${status}，业务码：${data.code}，message：${data.message}`);
  log(`- 响应示例：\`\`\`json\n${JSON.stringify(data, null, 2).slice(0, 900)}\n\`\`\``);
  log(`- 结论：${ok ? '通过' : '未通过'}\n`);
  return data;
}

(async () => {
  log('# 接口自测记录（Apifox / Postman 等价自测）');
  log('');
  log(`- 测试人：万逸泽（24001010412）`);
  log(`- 测试时间：${new Date().toLocaleString('zh-CN')}`);
  log(`- 测试地址：${BASE}`);
  log('');

  await step('1. 健康检查', 'GET', '/api/health');
  await step('2. 快递公司列表（分类）', 'GET', '/api/companies');
  await step('3. 包裹列表（分页）', 'GET', '/api/parcels?page=1&size=3');
  await step('4. 包裹列表（按快递公司筛选）', 'GET', '/api/parcels?page=1&size=2&companyId=1');
  const detail = await step('5. 包裹详情（URL 传参 id）', 'GET', '/api/parcels/1');
  await step('6. 包裹搜索', 'GET', '/api/parcels/search?kw=顺丰&page=1&size=3');
  await step('7. 按运单号查件', 'GET', `/api/parcels/track?no=${encodeURIComponent(detail.data.parcel.wan_tracking_no)}`);

  const login = await step('8. 登录（管理员）', 'POST', '/api/auth/login', { username: 'wan_admin', password: '123456' });
  const token = login.data.token;
  await step('9. 获取当前登录用户', 'GET', '/api/auth/me', null, token);
  await step('10. 我的包裹', 'GET', '/api/parcels/mine?page=1&size=3', null, token);
  await step('11. 我的收藏', 'GET', '/api/favorites', null, token);
  const commentRes = await step('12. 提交评价', 'POST', '/api/comments', { parcelId: 1, rating: 5, content: '接口自测：取件很方便，服务很好！' }, token);
  const commentId = commentRes.data.comment.wan_id;
  await step('13. 评价列表', 'GET', '/api/comments?size=3');

  await step('14. 未登录访问后台接口（应被拦截）', 'GET', '/api/admin/parcels', null, null, 401);
  await step('15. 仪表盘统计（图表数据来源）', 'GET', '/api/admin/stats/overview', null, token);
  await step('16. 后台包裹列表（搜索 + 分页）', 'GET', '/api/admin/parcels?page=1&size=3&kw=万逸泽', null, token);

  const add = await step('17. 后台新增包裹', 'POST', '/api/admin/parcels', {
    wan_tracking_no: `TEST${Date.now()}`, wan_company_id: 1, wan_receiver_name: '测试收件人',
    wan_receiver_phone: '13800000000', wan_pickup_code: '01-01-0001', wan_cabinet: 'A-01-01',
    wan_status: 'pending', wan_weight: 2.5, wan_size: '中件（1-5kg）', wan_origin: '测试寄件地',
    wan_cover: 'parcel1.jpg', wan_remark: '接口自测新增'
  }, token);
  const newId = add.data.row.wan_id;
  await step('18. 后台修改包裹', 'PUT', `/api/admin/parcels/${newId}`, { wan_status: 'picked', wan_remark: '接口自测已修改' }, token);
  await step('19. 后台删除包裹', 'DELETE', `/api/admin/parcels/${newId}`, null, token);
  await step('20. 后台快递公司列表', 'GET', '/api/admin/companies?page=1&size=3', null, token);
  await step('21. 后台用户列表', 'GET', '/api/admin/users?page=1&size=3', null, token);
  await step('22. 后台评价列表', 'GET', '/api/admin/comments?page=1&size=3', null, token);
  const userLogin = await call('POST', '/api/auth/login', { username: 'wanyize', password: '123456' });
  await step('23. 普通用户访问后台接口（应被拦截）', 'GET', '/api/admin/parcels', null, userLogin.data.data.token, 403);
  await step('24. 大模型配置状态', 'GET', '/api/llm/status');
  await step('25. 清理自测产生的评价（后台删除）', 'DELETE', `/api/admin/comments/${commentId}`, null, token);

  log('---');
  log(`**自测结果：通过 ${pass} 项，未通过 ${fail} 项**`);

  const out = path.join(__dirname, '..', '..', 'docs', 'wan-api-test-log.md');
  fs.writeFileSync(out, lines.join('\n'), 'utf8');
  console.log('\n记录已写入：', out);
  process.exit(fail ? 1 : 0);
})();
