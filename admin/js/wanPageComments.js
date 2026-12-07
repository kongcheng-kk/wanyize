/* ============================================================================
 * 文件名：wanPageComments.js（评价管理页配置）
 * 项目：菜鸟驿站（模仿与制作）—— 高级网页设计I 三级项目
 * 作者：万逸泽   学号：24001010412   班级：24004
 * 时间：2026-12-07
 * ==========================================================================*/
(function () {
  'use strict';

  window.WAN_ENTITY = {
    entity: 'comments',
    title: '评价',
    columns: [
      { key: 'wan_id', label: 'ID' },
      { key: 'wan_tracking_no', label: '运单号' },
      { key: 'wan_username', label: '用户' },
      { key: 'wan_rating', label: '评分', render: (r) => wan.stars(r.wan_rating) },
      { key: 'wan_content', label: '评价内容', wrap: true },
      { key: 'wan_reply', label: '驿站回复', wrap: true, render: (r) => wan.escape(r.wan_reply || '—') },
      { key: 'wan_created_at', label: '评价时间', render: (r) => wan.formatTime(r.wan_created_at) }
    ],
    fields: [
      { name: 'wan_parcel_id', label: '关联包裹 ID', type: 'number', required: true, placeholder: '包裹主键 ID' },
      { name: 'wan_user_id', label: '评价用户 ID', type: 'number', required: true, placeholder: '用户主键 ID' },
      {
        name: 'wan_rating', label: '评分', type: 'select', default: 5,
        options: [5, 4, 3, 2, 1].map((n) => ({ value: n, label: `${n} 星` }))
      },
      { name: 'wan_content', label: '评价内容', type: 'textarea', required: true },
      { name: 'wan_reply', label: '驿站回复', type: 'textarea', placeholder: '选填，回复后前台可见' }
    ]
  };

  window.wanOnAdminReady = function () {
    wanAdmin.entityPage(window.WAN_ENTITY);
  };
})();
