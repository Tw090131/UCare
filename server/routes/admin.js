const express = require('express');
const router = express.Router();
const { authenticate, authorize } = require('../middleware/auth');
const User = require('../models/User');
const Treatment = require('../models/Treatment');
const AdverseEvent = require('../models/AdverseEvent');
const { QuestionnaireResponse } = require('../models/Questionnaire');
const { Education } = require('../models/Education');

// 获取统计数据
router.get('/statistics', authenticate, authorize('admin', 'nurse'), async (req, res) => {
  try {
    const totalPatients = await User.countDocuments({ role: 'patient', status: 'active' });
    const totalTreatments = await Treatment.countDocuments({ status: 'active' });
    const totalAdverseEvents = await AdverseEvent.countDocuments();
    const totalQuestionnaires = await QuestionnaireResponse.countDocuments({ status: 'completed' });
    const totalEducations = await Education.countDocuments({ status: 'published' });
    
    // 最近30天的数据
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    
    const recentPatients = await User.countDocuments({
      role: 'patient',
      status: 'active',
      createdAt: { $gte: thirtyDaysAgo },
    });
    
    const recentAdverseEvents = await AdverseEvent.countDocuments({
      createdAt: { $gte: thirtyDaysAgo },
    });
    
    res.json({
      overview: {
        totalPatients,
        totalTreatments,
        totalAdverseEvents,
        totalQuestionnaires,
        totalEducations,
      },
      recent: {
        newPatients: recentPatients,
        newAdverseEvents: recentAdverseEvents,
      },
    });
  } catch (error) {
    res.status(500).json({ message: '获取统计数据失败', error: error.message });
  }
});

// 导出数据（科研用）
router.get('/export', authenticate, authorize('admin', 'nurse'), async (req, res) => {
  try {
    const { type, startDate, endDate } = req.query;
    
    let data = [];
    
    if (type === 'adverse-events') {
      const query = {};
      if (startDate) query.occurrenceDate = { $gte: new Date(startDate) };
      if (endDate) {
        query.occurrenceDate = query.occurrenceDate || {};
        query.occurrenceDate.$lte = new Date(endDate);
      }
      
      data = await AdverseEvent.find(query)
        .populate('patientId', 'name age gender')
        .populate('treatmentId', 'regimenName treatmentType');
    } else if (type === 'questionnaires') {
      const query = { status: 'completed' };
      if (startDate) query.completedAt = { $gte: new Date(startDate) };
      if (endDate) {
        query.completedAt = query.completedAt || {};
        query.completedAt.$lte = new Date(endDate);
      }
      
      data = await QuestionnaireResponse.find(query)
        .populate('patientId', 'name age gender')
        .populate('questionnaireId', 'name');
    } else if (type === 'treatments') {
      data = await Treatment.find()
        .populate('patientId', 'name age gender')
        .populate('createdBy', 'name');
    }
    
    res.json({
      type,
      count: data.length,
      data,
      exportedAt: new Date(),
    });
  } catch (error) {
    res.status(500).json({ message: '导出数据失败', error: error.message });
  }
});

module.exports = router;
