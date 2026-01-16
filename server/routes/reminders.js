const express = require('express');
const router = express.Router();
const { authenticate, checkPatientAccess } = require('../middleware/auth');
const Reminder = require('../models/Reminder');
const reminderService = require('../services/reminderService');

// 获取提醒列表
router.get('/', authenticate, async (req, res) => {
  try {
    const query = {};
    
    if (req.user.role === 'patient') {
      query.patientId = req.user._id;
    } else if (req.query.patientId) {
      query.patientId = req.query.patientId;
    }
    
    const { status, reminderType } = req.query;
    if (status) query.status = status;
    if (reminderType) query.reminderType = reminderType;
    
    const reminders = await Reminder.find(query)
      .populate('patientId', 'name')
      .populate('treatmentId', 'regimenName')
      .sort({ reminderTime: -1 });
    
    res.json(reminders);
  } catch (error) {
    res.status(500).json({ message: '获取提醒列表失败', error: error.message });
  }
});

// 获取单个提醒
router.get('/:id', authenticate, async (req, res) => {
  try {
    const reminder = await Reminder.findById(req.params.id)
      .populate('patientId', 'name')
      .populate('treatmentId', 'regimenName');
    
    if (!reminder) {
      return res.status(404).json({ message: '提醒不存在' });
    }
    
    // 检查权限
    if (req.user.role === 'patient' && reminder.patientId._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: '无权访问' });
    }
    
    res.json(reminder);
  } catch (error) {
    res.status(500).json({ message: '获取提醒详情失败', error: error.message });
  }
});

// 创建提醒
router.post('/', authenticate, async (req, res) => {
  try {
    const {
      patientId,
      treatmentId,
      reminderType,
      title,
      content,
      reminderTime,
      advanceHours,
      repeatRule,
    } = req.body;
    
    // 患者只能为自己创建提醒
    const targetPatientId = req.user.role === 'patient' ? req.user._id : patientId;
    
    const reminder = new Reminder({
      patientId: targetPatientId,
      treatmentId,
      reminderType,
      title,
      content,
      reminderTime,
      advanceHours,
      repeatRule,
    });
    
    await reminder.save();
    res.status(201).json(reminder);
  } catch (error) {
    res.status(500).json({ message: '创建提醒失败', error: error.message });
  }
});

// 服药打卡
router.post('/:id/checkin', authenticate, async (req, res) => {
  try {
    const { status, notes } = req.body;
    const reminder = await reminderService.checkInMedication(req.params.id, status, notes);
    res.json(reminder);
  } catch (error) {
    res.status(500).json({ message: '打卡失败', error: error.message });
  }
});

// 标记提醒为已读
router.post('/:id/read', authenticate, async (req, res) => {
  try {
    const reminder = await Reminder.findById(req.params.id);
    
    if (!reminder) {
      return res.status(404).json({ message: '提醒不存在' });
    }
    
    reminder.isRead = true;
    reminder.readAt = new Date();
    await reminder.save();
    
    res.json(reminder);
  } catch (error) {
    res.status(500).json({ message: '标记已读失败', error: error.message });
  }
});

module.exports = router;
