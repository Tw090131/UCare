// pages/questionnaire/detail.js
const app = getApp();
const { showToast } = require('../../utils/util');

Page({
  data: {
    questionnaire: null,
    responses: {},
    currentQuestionIndex: 0,
  },

  onLoad(options) {
    if (options.id) {
      this.loadQuestionnaire(options.id);
    }
  },

  // 加载问卷详情
  async loadQuestionnaire(id) {
    wx.showLoading({ title: '加载中...' });

    try {
      const questionnaire = await app.request({ url: `/questionnaires/${id}` });
      this.setData({
        questionnaire,
      });
    } catch (error) {
      showToast('加载失败');
      console.error(error);
    } finally {
      wx.hideLoading();
    }
  },

  // 回答问题
  answerQuestion(e) {
    const questionId = e.currentTarget.dataset.questionid;
    const value = e.currentTarget.dataset.value;
    let answer = e.detail.value;
    
    // 如果是评分题，使用data-value
    if (value !== undefined) {
      answer = value;
    }
    
    this.setData({
      [`responses.${questionId}`]: answer,
    });
  },

  // 上一题
  prevQuestion() {
    if (this.data.currentQuestionIndex > 0) {
      this.setData({
        currentQuestionIndex: this.data.currentQuestionIndex - 1,
      });
    }
  },

  // 下一题
  nextQuestion() {
    const questions = this.data.questionnaire.questions;
    if (this.data.currentQuestionIndex < questions.length - 1) {
      this.setData({
        currentQuestionIndex: this.data.currentQuestionIndex + 1,
      });
    } else {
      this.submitQuestionnaire();
    }
  },

  // 提交问卷
  async submitQuestionnaire() {
    wx.showModal({
      title: '确认提交',
      content: '确定要提交问卷吗？提交后无法修改。',
      success: async (res) => {
        if (res.confirm) {
          wx.showLoading({ title: '提交中...' });

          try {
            const responses = Object.keys(this.data.responses).map(questionId => ({
              questionId,
              answer: this.data.responses[questionId],
            }));

            await app.request({
              url: `/questionnaires/${this.data.questionnaire._id}/submit`,
              method: 'POST',
              data: { responses },
            });

            wx.hideLoading();
            showToast('提交成功', 'success');
            
            setTimeout(() => {
              wx.navigateBack();
            }, 1500);
          } catch (error) {
            wx.hideLoading();
            showToast('提交失败');
            console.error(error);
          }
        }
      },
    });
  },
});
