// pages/education/detail.js
const app = getApp();
const { showToast } = require('../../utils/util');

Page({
  data: {
    education: null,
    readProgress: 0,
  },

  onLoad(options) {
    if (options.id) {
      this.loadEducation(options.id);
    }
  },

  // 加载宣教内容
  async loadEducation(id) {
    wx.showLoading({ title: '加载中...' });

    try {
      const education = await app.request({ url: `/educations/${id}` });
      this.setData({
        education,
      });
    } catch (error) {
      showToast('加载失败');
      console.error(error);
    } finally {
      wx.hideLoading();
    }
  },

  // 更新阅读进度
  async updateProgress() {
    if (!this.data.education) return;

    const progress = Math.min(this.data.readProgress + 10, 100);
    this.setData({
      readProgress: progress,
    });

    try {
      await app.request({
        url: `/educations/${this.data.education._id}/read`,
        method: 'POST',
        data: {
          progress,
          isCompleted: progress >= 100,
        },
      });
    } catch (error) {
      console.error('更新阅读进度失败', error);
    }
  },

  // 滚动监听
  onPageScroll() {
    this.updateProgress();
  },
});
