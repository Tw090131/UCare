// pages/reminder/reminder.js
const app = getApp();
const { formatTime, showToast } = require('../../utils/util');

Page({
  data: {
    reminders: [],
    filterStatus: 'all', // all, pending, sent, completed
  },

  onLoad() {
    this.loadReminders();
  },

  onShow() {
    this.loadReminders();
  },

  // 加载提醒列表
  async loadReminders() {
    wx.showLoading({ title: '加载中...' });

    try {
      const params = {};
      if (this.data.filterStatus !== 'all') {
        params.status = this.data.filterStatus;
      }

      const reminders = await app.request({
        url: '/reminders',
        data: params,
      });

      const processedReminders = reminders.map(reminder => ({
        ...reminder,
        timeStr: formatTime(new Date(reminder.reminderTime), 'YYYY-MM-DD HH:mm'),
      }));

      this.setData({
        reminders: processedReminders,
      });
    } catch (error) {
      showToast('加载失败');
      console.error(error);
    } finally {
      wx.hideLoading();
    }
  },

  // 切换筛选
  switchFilter(e) {
    const status = e.currentTarget.dataset.status;
    this.setData({
      filterStatus: status,
    });
    this.loadReminders();
  },

  // 标记已读
  async markAsRead(e) {
    const id = e.currentTarget.dataset.id;
    
    try {
      await app.request({
        url: `/reminders/${id}/read`,
        method: 'POST',
      });
      
      this.loadReminders();
      showToast('已标记为已读', 'success');
    } catch (error) {
      showToast('操作失败');
    }
  },

  // 服药打卡
  async checkIn(e) {
    const id = e.currentTarget.dataset.id;
    
    wx.showActionSheet({
      itemList: ['已服药', '漏服', '延迟服药'],
      success: async (res) => {
        const statusMap = ['taken', 'missed', 'delayed'];
        const status = statusMap[res.tapIndex];
        
        try {
          await app.request({
            url: `/reminders/${id}/checkin`,
            method: 'POST',
            data: { status },
          });
          
          this.loadReminders();
          showToast('打卡成功', 'success');
        } catch (error) {
          showToast('打卡失败');
        }
      },
    });
  },
});
