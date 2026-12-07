/* ============================================================================
 * 文件名：wanDashboard.js（仪表盘脚本）
 * 项目：菜鸟驿站（模仿与制作）—— 高级网页设计I 三级项目
 * 作者：万逸泽   学号：24001010412   班级：24004
 * 时间：2026-12-07
 * 说明：所有图表数据均来自 GET /api/admin/stats/overview 接口，不写死
 * ==========================================================================*/
(function () {
  'use strict';

  const WAN_BLUE = '#0b6fd6';
  const WAN_GREEN = '#12a150';
  const WAN_COLORS = ['#0b6fd6', '#12a150', '#ff7a18', '#7a4dff', '#00b2c8', '#f0a300', '#e1251b', '#6a2c91'];

  async function wanInitDashboard() {
    let data;
    try {
      data = await wan.request('api/admin/stats/overview');
    } catch (e) {
      wan.toast(e.message, 'error');
      return;
    }

    /* KPI 卡片 */
    const kpi = document.getElementById('wanKpiRow');
    kpi.innerHTML = [
      ['ri-box-3-line', '在库包裹总数', data.totals.wan_parcel_total],
      ['ri-time-line', '待取件包裹', data.totals.wan_parcel_pending],
      ['ri-user-line', '注册用户', data.totals.wan_user_total],
      ['ri-star-line', '平均评分', data.totals.wan_comment_avg]
    ].map(([icon, label, val]) => `
      <div class="wan-kpi">
        <div class="wan-kpi-icon"><i class="${icon}"></i></div>
        <div><span>${label}</span><b>${val}</b></div>
      </div>`).join('');

    /* 图 1：各快递公司包裹数量（柱状图） */
    const chart1 = echarts.init(document.getElementById('wanChartCompany'));
    chart1.setOption({
      tooltip: { trigger: 'axis' },
      grid: { left: 40, right: 20, top: 30, bottom: 50 },
      xAxis: {
        type: 'category',
        data: data.byCompany.map((x) => x.wan_name),
        axisLabel: { interval: 0, rotate: 28, fontSize: 12 }
      },
      yAxis: { type: 'value', name: '包裹数' },
      series: [{
        name: '包裹数量',
        type: 'bar',
        barMaxWidth: 36,
        itemStyle: { borderRadius: [6, 6, 0, 0], color: WAN_BLUE },
        data: data.byCompany.map((x) => x.wan_count)
      }]
    });

    /* 图 2：包裹状态占比（饼图） */
    const chart2 = echarts.init(document.getElementById('wanChartStatus'));
    chart2.setOption({
      tooltip: { trigger: 'item', formatter: '{b}：{c} 件（{d}%）' },
      legend: { bottom: 0, itemWidth: 12, itemHeight: 12 },
      color: [WAN_BLUE, WAN_GREEN, '#ff7a18', '#e1251b'],
      series: [{
        name: '包裹状态',
        type: 'pie',
        radius: ['42%', '68%'],
        center: ['50%', '45%'],
        itemStyle: { borderRadius: 6, borderColor: '#fff', borderWidth: 2 },
        label: { formatter: '{b}\n{d}%', fontSize: 12 },
        data: data.byStatus.map((x) => ({ name: x.wan_label, value: x.wan_count }))
      }]
    });

    /* 图 3：近 7 天入库数量（折线图） */
    const chart3 = echarts.init(document.getElementById('wanChartDay'));
    chart3.setOption({
      tooltip: { trigger: 'axis' },
      grid: { left: 40, right: 20, top: 30, bottom: 40 },
      xAxis: { type: 'category', data: data.byDay.map((x) => x.wan_day.slice(5)) },
      yAxis: { type: 'value', name: '入库件数' },
      series: [{
        name: '入库数量',
        type: 'line',
        smooth: true,
        symbolSize: 8,
        lineStyle: { width: 3, color: WAN_GREEN },
        itemStyle: { color: WAN_GREEN },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(18,161,80,.28)' },
            { offset: 1, color: 'rgba(18,161,80,0)' }
          ])
        },
        data: data.byDay.map((x) => x.wan_count)
      }]
    });

    /* 图 4：评价评分分布（柱状图） */
    const chart4 = echarts.init(document.getElementById('wanChartRating'));
    chart4.setOption({
      tooltip: { trigger: 'axis' },
      grid: { left: 40, right: 20, top: 30, bottom: 40 },
      xAxis: { type: 'category', data: data.byRating.map((x) => `${x.wan_rating} 星`) },
      yAxis: { type: 'value', name: '评价数' },
      series: [{
        name: '评价数量',
        type: 'bar',
        barMaxWidth: 40,
        itemStyle: { borderRadius: [6, 6, 0, 0], color: WAN_COLORS[3] },
        data: data.byRating.map((x) => x.wan_count)
      }]
    });

    window.addEventListener('resize', () => {
      [chart1, chart2, chart3, chart4].forEach((c) => c.resize());
    });
  }

  window.wanOnAdminReady = wanInitDashboard;
})();
