// pages/adverse/add.js
const app = getApp();
const { getAdverseEventTypeName, getSeverityName, showToast } = require('../../utils/util');

Page({
  data: {
    eventType: '',
    eventTypeIndex: -1,
    eventTypeLabel: '请选择',
    severity: '',
    severityIndex: -1,
    severityLabel: '请选择',
    occurrenceDate: '',
    duration: '',
    description: '',
    management: '',
    
    eventTypes: [
      { value: 'nausea_vomiting', label: '恶心呕吐' },
      { value: 'diarrhea', label: '腹泻' },
      { value: 'constipation', label: '便秘' },
      { value: 'oral_ulcer', label: '口腔溃疡' },
      { value: 'fatigue', label: '乏力' },
      { value: 'fever', label: '发热' },
      { value: 'joint_pain', label: '关节痛' },
      { value: 'mood_change', label: '情绪变化' },
      { value: 'hair_loss', label: '脱发' },
      { value: 'hot_flash', label: '潮热' },
      { value: 'insomnia', label: '失眠' },
      { value: 'other', label: '其他' },
    ],
    
    severities: [
      { value: 'mild', label: '轻度' },
      { value: 'moderate', label: '中度' },
      { value: 'severe', label: '重度' },
    ],
  },

  onLoad(options) {
    // 如果有传入的不良反应类型，直接设置
    if (options.type) {
      const index = this.data.eventTypes.findIndex(item => item.value === options.type);
      if (index !== -1) {
        this.setData({
          eventType: options.type,
          eventTypeIndex: index,
          eventTypeLabel: this.data.eventTypes[index].label,
        });
      }
    }
    
    // 设置默认日期为今天
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    const dateStr = `${year}-${month}-${day}`;
    this.setData({
      occurrenceDate: dateStr,
    });
  },

  // 选择不良反应类型
  selectEventType(e) {
    const index = parseInt(e.detail.value);
    const selected = this.data.eventTypes[index];
    this.setData({
      eventType: selected.value,
      eventTypeIndex: index,
      eventTypeLabel: selected.label,
    });
  },

  // 选择严重程度
  selectSeverity(e) {
    const index = parseInt(e.detail.value);
    const selected = this.data.severities[index];
    this.setData({
      severity: selected.value,
      severityIndex: index,
      severityLabel: selected.label,
    });
  },

  // 选择日期
  selectDate(e) {
    this.setData({
      occurrenceDate: e.detail.value,
    });
  },

  // 输入持续时间
  inputDuration(e) {
    this.setData({
      duration: e.detail.value,
    });
  },

  // 输入描述
  inputDescription(e) {
    this.setData({
      description: e.detail.value,
    });
  },

  // 输入处理措施
  inputManagement(e) {
    this.setData({
      management: e.detail.value,
    });
  },

  // 提交
  async submit() {
    if (!this.data.eventType) {
      showToast('请选择不良反应类型');
      return;
    }

    if (!this.data.severity) {
      showToast('请选择严重程度');
      return;
    }

    wx.showLoading({ title: '提交中...' });

    try {
      const result = await app.request({
        url: '/adverse-events',
        method: 'POST',
        data: {
          eventType: this.data.eventType,
          severity: this.data.severity,
          occurrenceDate: this.data.occurrenceDate,
          duration: this.data.duration ? parseInt(this.data.duration) : undefined,
          description: this.data.description,
          management: this.data.management,
        },
      });

      wx.hideLoading();
      showToast('提交成功', 'success');
      
      // 如果有推荐的宣教内容，提示用户
      if (result.recommendedEducations && result.recommendedEducations.length > 0) {
        wx.showModal({
          title: '提示',
          content: '系统为您推荐了相关的健康宣教内容，是否查看？',
          success: (res) => {
            if (res.confirm) {
              wx.navigateTo({
                url: `/pages/education/detail?id=${result.recommendedEducations[0]._id}`,
              });
            } else {
              wx.navigateBack();
            }
          },
        });
      } else {
        setTimeout(() => {
          wx.navigateBack();
        }, 1500);
      }
    } catch (error) {
      wx.hideLoading();
      showToast('提交失败');
      console.error(error);
    }
  },
});
