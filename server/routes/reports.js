const express = require('express');
const router = express.Router();
const { authenticate, checkPatientAccess } = require('../middleware/auth');
const Report = require('../models/Report');
const Treatment = require('../models/Treatment');
const Reminder = require('../models/Reminder');
const AdverseEvent = require('../models/AdverseEvent');
const { QuestionnaireResponse } = require('../models/Questionnaire');
const { EducationRead } = require('../models/Education');
const moment = require('moment');

// 生成护理报告
router.post('/generate', authenticate, async (req, res) => {
  try {
    const { patientId, reportType, startDate, endDate } = req.body;
    
    const targetPatientId = req.user.role === 'patient' ? req.user._id : patientId;
    
    if (!targetPatientId) {
      return res.status(400).json({ message: '缺少患者ID' });
    }
    
    let period = {};
    
    if (reportType === 'cycle') {
      // 获取当前周期
      const treatment = await Treatment.findOne({
        patientId: targetPatientId,
        status: 'active',
      });
      
      if (!treatment) {
        return res.status(404).json({ message: '未找到进行中的治疗' });
      }
      
      const currentCycle = treatment.calculateCurrentCycle();
      const cycleStart = new Date(treatment.startDate);
      cycleStart.setDate(cycleStart.getDate() + (currentCycle - 1) * treatment.cycleLength);
      
      period.startDate = cycleStart;
      period.endDate = new Date();
    } else if (reportType === 'monthly') {
      period.startDate = startDate || moment().startOf('month').toDate();
      period.endDate = endDate || moment().endOf('month').toDate();
    } else {
      period.startDate = startDate || moment().subtract(30, 'days').toDate();
      period.endDate = endDate || new Date();
    }
    
    // 计算治疗依从性
    const treatments = await Treatment.find({
      patientId: targetPatientId,
    });
    
    let totalTreatments = 0;
    let completedTreatments = 0;
    
    treatments.forEach(treatment => {
      treatment.cycles.forEach(cycle => {
        totalTreatments++;
        if (cycle.status === 'completed') {
          completedTreatments++;
        }
      });
    });
    
    const treatmentRate = totalTreatments > 0 ? (completedTreatments / totalTreatments) * 100 : 0;
    
    // 计算服药依从性
    const medicationReminders = await Reminder.find({
      patientId: targetPatientId,
      reminderType: 'medication',
    });
    
    let totalMedications = 0;
    let completedMedications = 0;
    let maxConsecutiveDays = 0;
    
    medicationReminders.forEach(reminder => {
      totalMedications += reminder.checkIns.length;
      completedMedications += reminder.checkIns.filter(c => c.status === 'taken').length;
      maxConsecutiveDays = Math.max(maxConsecutiveDays, reminder.consecutiveDays);
    });
    
    const medicationRate = totalMedications > 0 ? (completedMedications / totalMedications) * 100 : 0;
    
    // 计算不良反应统计
    const adverseEvents = await AdverseEvent.find({
      patientId: targetPatientId,
      occurrenceDate: {
        $gte: period.startDate,
        $lte: period.endDate,
      },
    });
    
    const adverseEventsByType = {};
    adverseEvents.forEach(event => {
      if (!adverseEventsByType[event.eventType]) {
        adverseEventsByType[event.eventType] = {
          type: event.eventType,
          count: 0,
          severity: { mild: 0, moderate: 0, severe: 0 },
        };
      }
      adverseEventsByType[event.eventType].count++;
      adverseEventsByType[event.eventType].severity[event.severity]++;
    });
    
    // 计算问卷完成情况
    const questionnaireResponses = await QuestionnaireResponse.find({
      patientId: targetPatientId,
      status: 'completed',
      completedAt: {
        $gte: period.startDate,
        $lte: period.endDate,
      },
    });
    
    // 计算宣教阅读情况
    const educationReads = await EducationRead.find({
      patientId: targetPatientId,
      readAt: {
        $gte: period.startDate,
        $lte: period.endDate,
      },
    });
    
    const totalRecommended = await require('../models/Education').Education.countDocuments({
      status: 'published',
    });
    
    const readRate = totalRecommended > 0 ? (educationReads.length / totalRecommended) * 100 : 0;
    
    // 创建报告
    const report = new Report({
      patientId: targetPatientId,
      reportType,
      period,
      compliance: {
        treatmentRate,
        medicationRate,
        totalTreatments,
        completedTreatments,
        totalMedications,
        completedMedications,
        consecutiveDays: maxConsecutiveDays,
      },
      adverseEvents: {
        total: adverseEvents.length,
        byType: Object.values(adverseEventsByType),
        trend: [], // TODO: 计算趋势数据
      },
      questionnaires: {
        total: questionnaireResponses.length,
        completed: questionnaireResponses.length,
        responses: questionnaireResponses.map(r => ({
          questionnaireId: r.questionnaireId,
          completedAt: r.completedAt,
          summary: r.responses,
        })),
      },
      educations: {
        totalRead: educationReads.length,
        totalRecommended,
        readRate,
        categories: [], // TODO: 按分类统计
      },
    });
    
    await report.save();
    res.status(201).json(report);
  } catch (error) {
    res.status(500).json({ message: '生成报告失败', error: error.message });
  }
});

// 获取报告列表
router.get('/', authenticate, async (req, res) => {
  try {
    const query = {};
    
    if (req.user.role === 'patient') {
      query.patientId = req.user._id;
    } else if (req.query.patientId) {
      query.patientId = req.query.patientId;
    }
    
    const reports = await Report.find(query)
      .populate('patientId', 'name')
      .sort({ generatedAt: -1 });
    
    res.json(reports);
  } catch (error) {
    res.status(500).json({ message: '获取报告列表失败', error: error.message });
  }
});

// 获取单个报告
router.get('/:id', authenticate, async (req, res) => {
  try {
    const report = await Report.findById(req.params.id)
      .populate('patientId', 'name');
    
    if (!report) {
      return res.status(404).json({ message: '报告不存在' });
    }
    
    // 检查权限
    if (req.user.role === 'patient' && report.patientId._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: '无权访问' });
    }
    
    res.json(report);
  } catch (error) {
    res.status(500).json({ message: '获取报告详情失败', error: error.message });
  }
});

module.exports = router;
