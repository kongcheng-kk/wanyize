/* ============================================================================
 * 文件名：wanSend.js（我要寄件页脚本）
 * 项目：菜鸟驿站（模仿与制作）—— 高级网页设计I 三级项目
 * 作者：万逸泽   学号：24001010412   班级：24004
 * 时间：2026-12-07
 * 效果：快递公司下拉加载、运费实时估算、表单校验、寄件下单
 * ==========================================================================*/
(function () {
  'use strict';

  const form = document.getElementById('wanSendForm');
  const btn = document.getElementById('wanSendBtn');
  const companySelect = document.getElementById('wanCompany');
  const sizeSelect = document.getElementById('wanSize');
  const weightInput = document.getElementById('wanWeight');

  /* 各快递公司首重 / 续重单价（元/kg），用于站内估算 */
  const WAN_PRICE = {
    SF: [12, 4], ZTO: [8, 2], YTO: [8, 2], YD: [7, 2],
    STO: [7, 2], JD: [11, 3], EMS: [10, 3], JT: [7, 2]
  };

  let wanCompanyCode = 'SF';

  async function wanLoadCompanies() {
    try {
      const data = await wan.request('api/companies');
      companySelect.innerHTML = '<option value="">请选择快递公司</option>' +
        data.list.map((c) => `<option value="${c.wan_id}" data-code="${c.wan_code}">${wan.escape(c.wan_name)}（${wan.escape(c.wan_phone)}）</option>`).join('');
      if (data.list.length) {
        companySelect.value = data.list[0].wan_id;
        wanCompanyCode = data.list[0].wan_code;
        wanCalcPrice();
      }
    } catch (e) {
      wan.toast(e.message, 'error');
    }
  }

  function wanCalcPrice() {
    const opt = companySelect.options[companySelect.selectedIndex];
    if (opt && opt.dataset.code) wanCompanyCode = opt.dataset.code;
    const [base, extra] = WAN_PRICE[wanCompanyCode] || [8, 2];
    const weight = Math.max(0.1, Number(weightInput.value) || 1);
    const extraKg = Math.max(0, Math.ceil(weight - 1));
    const total = base + extraKg * extra;
    document.getElementById('wanPriceBase').textContent = `${base} 元 / 1kg`;
    document.getElementById('wanPriceExtra').textContent = extraKg ? `${extraKg} kg × ${extra} 元 = ${extraKg * extra} 元` : '0 元';
    document.getElementById('wanPriceTotal').textContent = `${total} 元`;
  }

  function wanValidate() {
    let ok = true;
    const name = document.getElementById('wanReceiverName');
    const phone = document.getElementById('wanReceiverPhone');
    const origin = document.getElementById('wanOrigin');
    const weight = document.getElementById('wanWeight');

    if (!companySelect.value) { wan.setError(companySelect, '请选择快递公司'); ok = false; } else wan.setError(companySelect, '');
    if (!name.value.trim()) { wan.setError(name, '请填写收件人姓名'); ok = false; } else wan.setError(name, '');
    if (!/^1[3-9]\d{9}$/.test(phone.value.trim())) { wan.setError(phone, '请输入正确的 11 位手机号'); ok = false; } else wan.setError(phone, '');
    if (!origin.value.trim()) { wan.setError(origin, '请填写寄件地'); ok = false; } else wan.setError(origin, '');
    if (!(Number(weight.value) > 0)) { wan.setError(weight, '请输入大于 0 的重量'); ok = false; } else wan.setError(weight, '');
    return ok;
  }

  document.addEventListener('DOMContentLoaded', () => {
    wanLoadCompanies();
    companySelect.addEventListener('change', wanCalcPrice);
    weightInput.addEventListener('input', wanCalcPrice);
    sizeSelect.addEventListener('change', () => {
      const map = { '小件（<1kg）': 0.8, '中件（1-5kg）': 3, '大件（5-20kg）': 10, '超大件（>20kg）': 25 };
      weightInput.value = map[sizeSelect.value] || 1;
      wanCalcPrice();
    });

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!wan.isLogin()) {
        wan.toast('请先登录后再寄件', 'info');
        setTimeout(() => { location.href = `login.html?redirect=${encodeURIComponent(location.pathname)}`; }, 800);
        return;
      }
      if (!wanValidate()) return;

      btn.disabled = true;
      btn.innerHTML = '<span class="wan-spinner" style="border-color:rgba(255,255,255,.4);border-top-color:#fff"></span>提交中…';
      try {
        const data = await wan.request('api/parcels', {
          method: 'POST',
          body: {
            companyId: Number(companySelect.value),
            receiverName: document.getElementById('wanReceiverName').value.trim(),
            receiverPhone: document.getElementById('wanReceiverPhone').value.trim(),
            origin: document.getElementById('wanOrigin').value.trim(),
            weight: Number(weightInput.value),
            size: sizeSelect.value,
            remark: document.getElementById('wanRemark').value.trim()
          }
        });
        wan.toast(`下单成功，运单号 ${data.parcel.wan_tracking_no}`, 'success');
        setTimeout(() => { location.href = `detail.html?id=${data.parcel.wan_id}`; }, 1200);
      } catch (err) {
        wan.toast(err.message, 'error');
        btn.disabled = false;
        btn.innerHTML = '<i class="ri-check-double-line"></i>提交寄件订单';
      }
    });
  });
})();
