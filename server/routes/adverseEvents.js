const express = require('express');
const router = express.Router();
const { authenticate, checkPatientAccess } = require('../middleware/auth');
const AdverseEvent = require('../models/AdverseEvent');
const { Education } = require('../models/Education');
const EducationRead = require('../models/Education').EducationRead;

// 获取不良反应记录列表
router.get('/', authenticate, async (req, res) => {
  try {
    const query = {};
    
    if (req.user.role === 'patient') {
      query.patientId = req.user._id;
    } else if (req.query.patientId) {
      query.patientId = req.query.patientId;
    }
    
    const { eventType, severity, startDate, endDate } = req.query;
    if (eventType) query.eventType = eventType;
    if (severity) query.severity = severity;
    
    if (startDate || endDate) {
      query.occurrenceDate = {};
      if (startDate) query.occurrenceDate.$gte = new Date(startDate);
      if (endDate) query.occurrenceDate.$lte = new Date(endDate);
    }
    
    const events = await AdverseEvent.find(query)
      .populate('patientId', 'name')
      .populate('treatmentId', 'regimenName')
      .sort({ occurrenceDate: -1 });
    
    res.json(events);
  } catch (error) {
    res.status(500).json({ message: '获取不良反应记录失败', error: error.message });
  }
});

// 获取单个不良反应记录
router.get('/:id', authenticate, async (req, res) => {
  try {
    const event = await AdverseEvent.findById(req.params.id)
      .populate('patientId', 'name')
      .populate('treatmentId', 'regimenName');
    
    if (!event) {
      return res.status(404).json({ message: '记录不存在' });
    }
    
    // 检查权限
    if (req.user.role === 'patient' && event.patientId._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: '无权访问' });
    }
    
    res.json(event);
  } catch (error) {
    res.status(500).json({ message: '获取记录详情失败', error: error.message });
  }
});

// 创建不良反应记录
router.post('/', authenticate, async (req, res) => {
  try {
    const {
      treatmentId,
      eventType,
      severity,
      occurrenceDate,
      duration,
      description,
      management,
    } = req.body;
    
    const event = new AdverseEvent({
      patientId: req.user.role === 'patient' ? req.user._id : req.body.patientId,
      treatmentId,
      eventType,
      severity,
      occurrenceDate: occurrenceDate || new Date(),
      duration,
      description,
      management,
    });
    
    await event.save();
    
    // 智能推送相关宣教内容
    if (!event.educationPushed) {
      const relatedEducations = await Education.find({
        status: 'published',
        relatedAdverseEvents: eventType,
      }).limit(3);
      
      if (relatedEducations.length > 0) {
        // TODO: 实际推送微信消息
        // 这里可以创建推送记录或直接发送消息
        
        event.educationPushed = true;
        await event.save();
        
        res.json({
          event,
          recommendedEducations: relatedEducations,
        });
        return;
      }
    }
    
    res.status(201).json(event);
  } catch (error) {
    res.status(500).json({ message: '创建记录失败', error: error.message });
  }
});

// 更新不良反应记录
router.put('/:id', authenticate, checkPatientAccess, async (req, res) => {
  try {
    const event = await AdverseEvent.findById(req.params.id);
    
    if (!event) {
      return res.status(404).json({ message: '记录不存在' });
    }
    
    const { severity, duration, description, management, isManaged } = req.body;
    
    if (severity) event.severity = severity;
    if (duration !== undefined) event.duration = duration;
    if (description) event.description = description;
    if (management) event.management = management;
    if (isManaged !== undefined) {
      event.isManaged = isManaged;
      if (isManaged) {
        event.managedAt = new Date();
      }
    }
    
    event.updatedAt = new Date();
    await event.save();
    
    res.json(event);
  } catch (error) {
    res.status(500).json({ message: '更新记录失败', error: error.message });
  }
});

module.exports = router;
