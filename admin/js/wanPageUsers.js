/* ============================================================================
 * 文件名：wanPageUsers.js（用户管理页配置）
 * 项目：菜鸟驿站（模仿与制作）—— 高级网页设计I 三级项目
 * 作者：万逸泽   学号：24001010412   班级：24004
 * 时间：2026-12-07
 * ==========================================================================*/
(function () {
  'use strict';

  window.WAN_ENTITY = {
    entity: 'users',
    title: '用户',
    columns: [
      { key: 'wan_id', label: 'ID' },
      { key: 'wan_username', label: '用户名' },
      { key: 'wan_realname', label: '真实姓名' },
      { key: 'wan_phone', label: '手机号' },
      { key: 'wan_email', label: '邮箱' },
      {
        key: 'wan_role', label: '角色',
        render: (r) => (r.wan_role === 'admin'
          ? '<span class="wan-status wan-status-shipping">管理员</span>'
          : '<span class="wan-status wan-status-picked">普通用户</span>')
      },
      {
        key: 'wan_status', label: '状态',
        render: (r) => (r.wan_status === 1
          ? '<span class="wan-status wan-status-picked">正常</span>'
          : '<span class="wan-status wan-status-returning">禁用</span>')
      },
      { key: 'wan_parcel_count', label: '包裹数' },
      { key: 'wan_created_at', label: '注册时间', render: (r) => wan.formatTime(r.wan_created_at) }
    ],
    fields: [
      { name: 'wan_username', label: '用户名', required: true, placeholder: '字母开头，4-20 位' },
      { name: 'wan_password', label: '登录密码', required: true, onlyAdd: true, placeholder: '不少于 6 位（新增必填）' },
      { name: 'wan_realname', label: '真实姓名' },
      { name: 'wan_phone', label: '手机号', placeholder: '11 位手机号' },
      { name: 'wan_email', label: '邮箱' },
      { name: 'wan_address', label: '默认收货地址' },
      {
        name: 'wan_role', label: '角色', type: 'select', default: 'user',
        options: [{ value: 'user', label: '普通用户' }, { value: 'admin', label: '管理员' }]
      },
      {
        name: 'wan_status', label: '状态', type: 'select', default: 1,
        options: [{ value: 1, label: '正常' }, { value: 0, label: '禁用' }]
      }
    ]
  };

  window.wanOnAdminReady = function () {
    wanAdmin.entityPage(window.WAN_ENTITY);
  };
})();
