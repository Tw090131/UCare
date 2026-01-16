// pages/report/report.js
const app = getApp();
const { showToast } = require('../../utils/util');

Page({
  data: {
    reports: [],
  },

  onLoad() {
    this.loadReports();
  },

  // 加载报告列表
  async loadReports() {
    wx.showLoading({ title: '加载中...' });

    try {
      const reports = await app.request({ url: '/reports' });
      this.setData({
        reports: reports || [],
      });
    } catch (error) {
      showToast('加载失败');
      console.error(error);
    } finally {
      wx.hideLoading();
    }
  },

  // 生成新报告
  async generateReport() {
    wx.showLoading({ title: '生成中...' });

    try {
      await app.request({
        url: '/reports/generate',
        method: 'POST',
        data: {
          reportType: 'monthly',
        },
      });
      
      showToast('报告生成成功', 'success');
      this.loadReports();
    } catch (error) {
      showToast('生成失败');
      console.error(error);
    } finally {
      wx.hideLoading();
    }
  },

  // 查看报告详情
  viewReportDetail(e) {
    const id = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: `/pages/report/detail?id=${id}`,
    });
  },
});
