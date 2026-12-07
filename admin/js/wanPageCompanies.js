/* ============================================================================
 * 文件名：wanPageCompanies.js（快递公司管理页配置）
 * 项目：菜鸟驿站（模仿与制作）—— 高级网页设计I 三级项目
 * 作者：万逸泽   学号：24001010412   班级：24004
 * 时间：2026-12-07
 * ==========================================================================*/
(function () {
  'use strict';

  window.WAN_ENTITY = {
    entity: 'companies',
    title: '快递公司',
    columns: [
      { key: 'wan_id', label: 'ID' },
      { key: 'wan_name', label: '公司名称', render: (r) => wan.companyHtml(r.wan_code, r.wan_name) },
      { key: 'wan_code', label: '编码' },
      { key: 'wan_phone', label: '客服电话' },
      { key: 'wan_desc', label: '简介', wrap: true },
      { key: 'wan_sort', label: '排序' },
      { key: 'wan_parcel_count', label: '在库包裹' }
    ],
    fields: [
      { name: 'wan_name', label: '公司名称', required: true, placeholder: '例如 顺丰速运' },
      { name: 'wan_code', label: '公司编码', required: true, placeholder: '例如 SF' },
      { name: 'wan_phone', label: '客服电话', placeholder: '例如 95538' },
      { name: 'wan_desc', label: '公司简介', type: 'textarea' },
      { name: 'wan_sort', label: '排序权重', type: 'number', default: 9 },
      {
        name: 'wan_status', label: '状态', type: 'select', default: 1,
        options: [{ value: 1, label: '启用' }, { value: 0, label: '停用' }]
      }
    ]
  };

  window.wanOnAdminReady = function () {
    wanAdmin.entityPage(window.WAN_ENTITY);
  };
})();
