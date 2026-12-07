/* ============================================================================
 * 文件名：wanPageParcels.js（包裹管理页配置）
 * 项目：菜鸟驿站（模仿与制作）—— 高级网页设计I 三级项目
 * 作者：万逸泽   学号：24001010412   班级：24004
 * 时间：2026-12-07
 * ==========================================================================*/
(function () {
  'use strict';

  let wanCompanyOptions = [];

  window.WAN_ENTITY = {
    entity: 'parcels',
    title: '包裹',
    columns: [
      { key: 'wan_tracking_no', label: '运单号' },
      { key: 'wan_company_name', label: '快递公司', render: (r) => wan.companyHtml(r.wan_company_code, r.wan_company_name) },
      { key: 'wan_receiver_name', label: '收件人' },
      { key: 'wan_receiver_phone', label: '手机号' },
      { key: 'wan_pickup_code', label: '取件码' },
      { key: 'wan_cabinet', label: '货架号' },
      { key: 'wan_status', label: '状态', render: (r) => wan.statusHtml(r.wan_status) },
      { key: 'wan_weight', label: '重量', render: (r) => `${r.wan_weight} kg` },
      { key: 'wan_in_time', label: '入库时间', render: (r) => wan.formatTime(r.wan_in_time) }
    ],
    fields: [
      { name: 'wan_tracking_no', label: '运单号', required: true, placeholder: '例如 SF000020261111' },
      { name: 'wan_company_id', label: '快递公司', type: 'select', required: true, options: [] },
      { name: 'wan_receiver_name', label: '收件人姓名', required: true },
      { name: 'wan_receiver_phone', label: '收件人手机号', required: true, placeholder: '11 位手机号' },
      { name: 'wan_pickup_code', label: '取件码', placeholder: '例如 01-02-1037' },
      { name: 'wan_cabinet', label: '货架号', placeholder: '例如 A-01-02' },
      {
        name: 'wan_status', label: '包裹状态', type: 'select', default: 'pending',
        options: [
          { value: 'pending', label: '待取件' },
          { value: 'picked', label: '已取件' },
          { value: 'shipping', label: '派送中' },
          { value: 'returning', label: '退回中' }
        ]
      },
      { name: 'wan_weight', label: '重量（kg）', type: 'number', default: 1 },
      {
        name: 'wan_size', label: '包裹规格', type: 'select', default: '中件（1-5kg）',
        options: ['小件（<1kg）', '中件（1-5kg）', '大件（5-20kg）', '超大件（>20kg）']
      },
      { name: 'wan_origin', label: '寄件地', placeholder: '例如 浙江省杭州市' },
      { name: 'wan_cover', label: '封面图片', default: 'parcel1.jpg', placeholder: 'images/ 下的文件名' },
      { name: 'wan_remark', label: '备注', type: 'textarea' }
    ],
    async beforeForm() {
      if (!wanCompanyOptions.length) {
        const data = await wan.request('api/companies');
        wanCompanyOptions = data.list.map((c) => ({ value: c.wan_id, label: c.wan_name }));
      }
      const f = window.WAN_ENTITY.fields.find((x) => x.name === 'wan_company_id');
      f.options = wanCompanyOptions;
    }
  };

  window.wanOnAdminReady = function () {
    wanAdmin.entityPage(window.WAN_ENTITY);
  };
})();
