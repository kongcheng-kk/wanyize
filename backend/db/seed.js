/* ============================================================================
 * 文件名：seed.js
 * 项目：菜鸟驿站（模仿与制作）—— 高级网页设计I 三级项目
 * 作者：万逸泽   学号：24001010412   班级：24004
 * 时间：2026-12-07
 * 说明：执行 init.sql 建表，并写入测试数据（种子数据）。运行：npm run seed
 * ==========================================================================*/
const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');
const Database = require('better-sqlite3');

const DB_PATH = path.join(__dirname, 'wan-station.db');
const SQL_PATH = path.join(__dirname, 'init.sql');

const db = new Database(DB_PATH);
db.pragma('journal_mode = WAL');

const sql = fs.readFileSync(SQL_PATH, 'utf8');
db.exec(sql);

/* ------------------------------ 1. 快递公司 ------------------------------ */
const companies = [
  ['顺丰速运', 'SF', '95538', '顺丰速运，国内直营时效件标杆，次日达覆盖全国主要城市。', 1],
  ['中通快递', 'ZTO', '95311', '中通快递，国内网点覆盖最广的加盟制快递之一，价格亲民。', 2],
  ['圆通速递', 'YTO', '95554', '圆通速递，通达系主力，航空件与陆运件并行。', 3],
  ['韵达快递', 'YD', '95546', '韵达快递，电商件占比高，网点下沉深入县域。', 4],
  ['申通快递', 'STO', '95543', '申通快递，老牌通达系企业，末端配送网络成熟。', 5],
  ['京东物流', 'JD', '950616', '京东物流，仓配一体，大件与冷链能力突出。', 6],
  ['邮政 EMS', 'EMS', '11183', '中国邮政速递物流，覆盖全国所有乡镇，偏远地区可达。', 7],
  ['极兔速递', 'JT', '400-820-1666', '极兔速递，东南亚起家的新锐快递，国内件量增长迅速。', 8]
];
const insCompany = db.prepare(
  `INSERT INTO wan_company (wan_name, wan_code, wan_phone, wan_desc, wan_sort, wan_status)
   VALUES (?, ?, ?, ?, ?, 1)`
);
companies.forEach((c) => insCompany.run(...c));

/* -------------------------------- 2. 用户 -------------------------------- */
const hash = (pwd) => bcrypt.hashSync(pwd, 10);
const users = [
  ['wan_admin', hash('123456'), '万逸泽', '13841100412', 'wanyize@wan-station.cn', '辽宁省大连市甘井子区软件园路 8 号', 'admin', 1],
  ['wanyize', hash('123456'), '万逸泽', '13841100412', 'wanyize@wan-station.cn', '辽宁省大连市甘井子区软件园路 8 号', 'user', 1],
  ['zhangwei', hash('123456'), '张伟', '13910203040', 'zhangwei@mail.cn', '北京市海淀区中关村南大街 12 号', 'user', 1],
  ['liuyang', hash('123456'), '刘洋', '13720304050', 'liuyang@mail.cn', '上海市浦东新区张江高科园区', 'user', 1],
  ['wangfang', hash('123456'), '王芳', '13630405060', 'wangfang@mail.cn', '广州市天河区珠江新城花城大道', 'user', 1],
  ['chenming', hash('123456'), '陈明', '13540506070', 'chenming@mail.cn', '深圳市南山区科技园科苑路', 'user', 1],
  ['zhaolei', hash('123456'), '赵磊', '13450607080', 'zhaolei@mail.cn', '杭州市西湖区文三路 258 号', 'user', 1],
  ['sunli', hash('123456'), '孙丽', '13360708090', 'sunli@mail.cn', '成都市武侯区天府大道中段', 'user', 1],
  ['zhoujie', hash('123456'), '周杰', '13270809010', 'zhoujie@mail.cn', '武汉市洪山区珞喻路 1037 号', 'user', 1],
  ['wutong', hash('123456'), '吴桐', '13180901020', 'wutong@mail.cn', '西安市雁塔区科技路 38 号', 'user', 1],
  ['disabled01', hash('123456'), '测试禁用账号', '13090102030', 'disable@mail.cn', '大连市沙河口区', 'user', 0]
];
const insUser = db.prepare(
  `INSERT INTO wan_user (wan_username, wan_password, wan_realname, wan_phone, wan_email, wan_address, wan_role, wan_status)
   VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
);
users.forEach((u) => insUser.run(...u));

/* -------------------------------- 3. 包裹 -------------------------------- */
const receivers = [
  ['万逸泽', '13841100412'], ['张伟', '13910203040'], ['刘洋', '13720304050'],
  ['王芳', '13630405060'], ['陈明', '13540506070'], ['赵磊', '13450607080'],
  ['孙丽', '13360708090'], ['周杰', '13270809010'], ['吴桐', '13180901020']
];
const origins = ['广东省深圳市', '浙江省杭州市', '江苏省南京市', '上海市', '北京市', '四川省成都市', '湖北省武汉市', '山东省青岛市', '福建省厦门市', '湖南省长沙市'];
const sizes = ['小件（<1kg）', '中件（1-5kg）', '大件（5-20kg）', '超大件（>20kg）'];
const statuses = ['pending', 'pending', 'pending', 'picked', 'picked', 'shipping', 'returning'];
const cabinets = ['A-01-01', 'A-01-02', 'A-02-03', 'B-01-05', 'B-02-06', 'C-01-02', 'C-03-08', 'D-02-11', 'E-01-04', 'F-02-09'];

const insParcel = db.prepare(
  `INSERT INTO wan_parcel
   (wan_tracking_no, wan_company_id, wan_user_id, wan_receiver_name, wan_receiver_phone,
    wan_pickup_code, wan_cabinet, wan_status, wan_weight, wan_size, wan_origin, wan_cover,
    wan_remark, wan_in_time, wan_out_time, wan_created_at)
   VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
);

const pad = (n, len) => String(n).padStart(len, '0');
const fmt = (d) => {
  const p = (x) => String(x).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`;
};

const base = new Date('2026-11-20T09:00:00');   // 评价等其余数据的基准时间
let seed = 7;
const rand = () => {
  seed = (seed * 9301 + 49297) % 233280;
  return seed / 233280;
};

/* 各快递公司包裹数量按真实业务比例分配（顺丰最多、极兔最少），合计 48 件 */
const companyWeights = [];
[[1, 9], [2, 8], [3, 7], [4, 6], [5, 6], [6, 5], [7, 4], [8, 3]].forEach(([id, n]) => {
  for (let k = 0; k < n; k++) companyWeights.push(id);
});

/* 近 17 天每日入库件数（合计 48），让"近 7 天入库数量"折线图呈现真实波动 */
const dayCounts = [1, 1, 2, 1, 2, 2, 3, 2, 3, 3, 3, 4, 3, 4, 4, 5, 5];
const dayPlan = [];
dayCounts.forEach((n, d) => { for (let k = 0; k < n; k++) dayPlan.push(d); });

for (let i = 1; i <= 48; i++) {
  const r = receivers[i % receivers.length];
  const companyId = companyWeights[(i * 29 + 11) % 48];
  const status = statuses[i % statuses.length];
  const dayIdx = dayPlan[i - 1];
  const inTime = new Date(2026, 10, 21 + dayIdx, 8 + ((i * 37) % 8), (i * 13) % 60, 0);
  const outTime = status === 'picked' ? fmt(new Date(inTime.getTime() + 26 * 3600 * 1000)) : '';
  const cover = `parcel${(i % 8) + 1}.jpg`;
  insParcel.run(
    `SF${pad(20261100 + i * 13, 12)}`.replace('SF', companies[companyId - 1][1]),
    companyId,
    (i % 9) + 2,
    r[0],
    r[1],
    status === 'shipping' ? '' : `${pad((i % 9) + 1, 2)}-${pad((i % 20) + 1, 2)}-${pad(1000 + i * 37, 4)}`,
    cabinets[i % cabinets.length],
    status,
    Number((0.5 + rand() * 12).toFixed(1)),
    sizes[i % sizes.length],
    origins[i % origins.length],
    cover,
    i % 5 === 0 ? '易碎品，请轻拿轻放' : i % 7 === 0 ? '需要冷藏存放' : '',
    fmt(inTime),
    outTime,
    fmt(new Date(inTime.getTime() - 30 * 3600 * 1000))   // 下单时间早于入库时间
  );
}

/* -------------------------------- 4. 评价 -------------------------------- */
const commentTexts = [
  ['取件很方便，扫码就能取，驿站小哥态度好。', 5],
  ['下班过来取件，货架找了一会儿，整体还算顺利。', 4],
  ['包裹被放在最上层，够不着，希望下次放低一点。', 3],
  ['短信通知很及时，取件码一目了然，五星好评。', 5],
  ['排队有点久，高峰期建议增加自助取件设备。', 4],
  ['寄件价格实惠，打包也很专业，会再来。', 5],
  ['有一次没收到短信，后来在 App 里查到了取件码。', 3],
  ['驿站环境干净，营业时间长，很适合上班族。', 5],
  ['大件包裹帮忙搬到车上，服务很到位。', 5],
  ['取件码输错了一次，系统提示很明确。', 4],
  ['希望增加上门送件服务，老人家取件不方便。', 3],
  ['整体体验不错，比快递柜灵活。', 4],
  ['第一次寄件，流程指引清晰，10 分钟搞定。', 5],
  ['货架编号有点绕，建议在门口放一张平面图。', 3],
  ['夜间取件也开放，很赞。', 5],
  ['客服回复很快，问题当天就解决了。', 5]
];
const insComment = db.prepare(
  `INSERT INTO wan_comment (wan_parcel_id, wan_user_id, wan_rating, wan_content, wan_reply, wan_created_at)
   VALUES (?, ?, ?, ?, ?, ?)`
);
const replies = ['', '感谢您的反馈，我们会持续改进服务。', '', '已反馈给站点负责人，感谢支持！', ''];
commentTexts.forEach((c, idx) => {
  const parcelId = ((idx * 3) % 48) + 1;
  const userId = (idx % 9) + 2;
  const t = new Date(base.getTime() + (idx + 3) * 20 * 3600 * 1000);
  insComment.run(parcelId, userId, c[1], c[0], replies[idx % replies.length], fmt(t));
});

/* -------------------------------- 5. 收藏 -------------------------------- */
const insFav = db.prepare(
  `INSERT OR IGNORE INTO wan_favorite (wan_user_id, wan_parcel_id, wan_created_at) VALUES (?, ?, ?)`
);
[[2, 1], [2, 4], [2, 9], [2, 17], [3, 2], [3, 6], [4, 3]].forEach((f, i) =>
  insFav.run(f[0], f[1], fmt(new Date(base.getTime() + (i + 2) * 12 * 3600 * 1000)))
);

const count = (t) => db.prepare(`SELECT COUNT(*) AS c FROM ${t}`).get().c;
console.log('种子数据写入完成：');
['wan_user', 'wan_company', 'wan_parcel', 'wan_comment', 'wan_favorite'].forEach((t) =>
  console.log(`  ${t}: ${count(t)} 条`)
);
db.close();
