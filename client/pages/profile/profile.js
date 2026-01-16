// pages/profile/profile.js
const app = getApp();
const { showToast } = require('../../utils/util');

Page({
  data: {
    userInfo: null,
    menuItems: [
      { icon: 'reminder', text: '治疗提醒', url: '/pages/reminder/reminder' },
      { icon: 'questionnaire', text: '需求问卷', url: '/pages/questionnaire/questionnaire' },
      { icon: 'adverse', text: '不良反应记录', url: '/pages/adverse/adverse' },
      { icon: 'report', text: '我的护理报告', url: '/pages/report/report' },
      { icon: 'settings', text: '设置', url: '/pages/settings/settings' },
    ],
  },

  onLoad() {
    this.loadUserInfo();
  },

  onShow() {
    this.loadUserInfo();
  },

  // 加载用户信息
  async loadUserInfo() {
    try {
      const userInfo = await app.request({ url: '/auth/me' });
      this.setData({
        userInfo: userInfo || app.globalData.userInfo,
      });
    } catch (error) {
      console.error(error);
    }
  },

  // 点击菜单项
  tapMenuItem(e) {
    const url = e.currentTarget.dataset.url;
    if (url) {
      wx.navigateTo({
        url,
      });
    }
  },

  // 退出登录
  logout() {
    wx.showModal({
      title: '提示',
      content: '确定要退出登录吗？',
      success: (res) => {
        if (res.confirm) {
          wx.removeStorageSync('token');
          wx.removeStorageSync('userInfo');
          app.globalData.token = null;
          app.globalData.userInfo = null;
          
          wx.reLaunch({
            url: '/pages/index/index',
          });
        }
      },
    });
  },
});
