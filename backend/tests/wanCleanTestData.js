const { wanDb } = require('../db');
const n = wanDb.prepare("DELETE FROM wan_comment WHERE wan_content LIKE '接口自测%'").run().changes;
console.log('删除测试评价', n, '条');
console.log('剩余评价', wanDb.prepare('SELECT COUNT(*) AS c FROM wan_comment').get().c);
