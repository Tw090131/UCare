// pages/education/education.js
const app = getApp();
const { showToast } = require('../../utils/util');

Page({
  data: {
    educations: [],
    categories: [
      { value: '', label: '全部' },
      { value: 'chemotherapy', label: '化疗相关' },
      { value: 'endocrine', label: '内分泌相关' },
      { value: 'targeted', label: '靶向相关' },
      { value: 'adverse_management', label: '不良反应处理' },
      { value: 'daily_care', label: '日常护理' },
      { value: 'recovery', label: '康复期' },
    ],
    selectedCategory: '',
    searchKeyword: '',
  },

  onLoad() {
    this.loadEducations();
  },

  // 加载宣教内容
  async loadEducations() {
    wx.showLoading({ title: '加载中...' });

    try {
      const params = {};
      if (this.data.selectedCategory) {
        params.category = this.data.selectedCategory;
      }
      if (this.data.searchKeyword) {
        params.search = this.data.searchKeyword;
      }

      const educations = await app.request({
        url: '/educations',
        data: params,
      });

      this.setData({
        educations: educations || [],
      });
    } catch (error) {
      showToast('加载失败');
      console.error(error);
    } finally {
      wx.hideLoading();
    }
  },

  // 选择分类
  selectCategory(e) {
    const category = e.currentTarget.dataset.category;
    this.setData({
      selectedCategory: category,
    });
    this.loadEducations();
  },

  // 搜索
  onSearchInput(e) {
    this.setData({
      searchKeyword: e.detail.value,
    });
  },

  onSearchConfirm() {
    this.loadEducations();
  },

  // 查看详情
  viewDetail(e) {
    const id = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: `/pages/education/detail?id=${id}`,
    });
  },
});
