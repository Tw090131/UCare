// pages/adverse/adverse.js
const app = getApp();
const { formatTime, getAdverseEventTypeName, getSeverityName, showToast } = require('../../utils/util');

Page({
  data: {
    adverseEvents: [],
  },

  onLoad() {
    this.loadAdverseEvents();
  },

  onShow() {
    this.loadAdverseEvents();
  },

  // 加载不良反应记录
  async loadAdverseEvents() {
    wx.showLoading({ title: '加载中...' });

    try {
      const events = await app.request({ url: '/adverse-events' });
      
      const processedEvents = events.map(event => ({
        ...event,
        typeName: getAdverseEventTypeName(event.eventType),
        severityName: getSeverityName(event.severity),
        dateStr: formatTime(new Date(event.occurrenceDate), 'YYYY-MM-DD'),
      }));

      this.setData({
        adverseEvents: processedEvents,
      });
    } catch (error) {
      showToast('加载失败');
      console.error(error);
    } finally {
      wx.hideLoading();
    }
  },

  // 添加记录
  addAdverseEvent() {
    wx.navigateTo({
      url: '/pages/adverse/add',
    });
  },
});
