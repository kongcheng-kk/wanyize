/* ============================================================================
 * 文件名：wanDump.js（数据库导出脚本）
 * 项目：菜鸟驿站（模仿与制作）—— 高级网页设计I 三级项目
 * 作者：万逸泽   学号：24001010412   班级：24004
 * 时间：2026-12-07
 * 用法：node db/wanDump.js
 * 产出：db/wan-station-export.sql（建表语句 + 全部数据 INSERT，可直接导入其他环境）
 * ==========================================================================*/
const fs = require('fs');
const path = require('path');
const Database = require('better-sqlite3');

const DB_PATH = path.join(__dirname, 'wan-station.db');
const OUT_PATH = path.join(__dirname, 'wan-station-export.sql');

const db = new Database(DB_PATH, { readonly: true });

const WAN_TABLES = ['wan_user', 'wan_company', 'wan_parcel', 'wan_comment', 'wan_favorite'];

const wanQuote = (v) => {
  if (v === null || v === undefined) return 'NULL';
  if (typeof v === 'number') return Number.isFinite(v) ? String(v) : 'NULL';
  return `'${String(v).replace(/'/g, "''")}'`;
};

const out = [];
out.push('-- ============================================================================');
out.push('-- 文件名：wan-station-export.sql');
out.push('-- 项目：菜鸟驿站（模仿与制作）—— 高级网页设计I 三级项目');
out.push('-- 作者：万逸泽   学号：24001010412   班级：24004');
out.push(`-- 导出时间：${new Date().toLocaleString('zh-CN')}`);
out.push('-- 说明：SQLite 数据库导出文件，含建表语句与全部数据，导入顺序即文件顺序');
out.push('-- ============================================================================');
out.push('');
out.push('PRAGMA foreign_keys = OFF;');
out.push('BEGIN TRANSACTION;');
out.push('');

let totalRows = 0;

WAN_TABLES.forEach((table, i) => {
  const schema = db.prepare(
    `SELECT sql FROM sqlite_master WHERE type = 'table' AND name = ?`
  ).get(table);
  const indexes = db.prepare(
    `SELECT sql FROM sqlite_master WHERE type = 'index' AND tbl_name = ? AND sql IS NOT NULL`
  ).all(table);

  out.push(`-- ------------------------------ ${i + 1}. ${table} ------------------------------`);
  out.push(`DROP TABLE IF EXISTS ${table};`);
  out.push(`${schema.sql};`);
  indexes.forEach((idx) => out.push(`${idx.sql};`));
  out.push('');

  const rows = db.prepare(`SELECT * FROM ${table}`).all();
  const cols = rows.length ? Object.keys(rows[0]) : [];
  rows.forEach((row) => {
    out.push(
      `INSERT INTO ${table} (${cols.join(', ')}) VALUES (${cols.map((c) => wanQuote(row[c])).join(', ')});`
    );
  });
  out.push('');
  totalRows += rows.length;
  console.log(`${table}: ${rows.length} 条`);
});

out.push('COMMIT;');
out.push('PRAGMA foreign_keys = ON;');
out.push('');

fs.writeFileSync(OUT_PATH, out.join('\n'), 'utf8');
console.log(`\n导出完成：${OUT_PATH}`);
console.log(`合计 ${totalRows} 条数据`);
db.close();
