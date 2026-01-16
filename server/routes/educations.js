const express = require('express');
const router = express.Router();
const { authenticate, authorize } = require('../middleware/auth');
const { Education, EducationRead } = require('../models/Education');
const Treatment = require('../models/Treatment');

// 获取宣教内容列表（患者端：智能推荐）
router.get('/recommended', authenticate, async (req, res) => {
  try {
    // 获取患者的当前治疗
    const treatments = await Treatment.find({
      patientId: req.user._id,
      status: 'active',
    });
    
    const treatmentTypes = treatments.map(t => t.treatmentType);
    
    // 获取最近的不良反应
    const AdverseEvent = require('../models/AdverseEvent');
    const recentEvents = await AdverseEvent.find({
      patientId: req.user._id,
    })
      .sort({ occurrenceDate: -1 })
      .limit(5);
    
    const recentEventTypes = recentEvents.map(e => e.eventType);
    
    // 查找推荐的宣教内容
    const query = {
      status: 'published',
      $or: [
        { treatmentStages: { $in: treatmentTypes } },
        { treatmentStages: 'all' },
        { relatedAdverseEvents: { $in: recentEventTypes } },
      ],
    };
    
    const educations = await Education.find(query)
      .populate('createdBy', 'name')
      .sort({ createdAt: -1 })
      .limit(20);
    
    res.json(educations);
  } catch (error) {
    res.status(500).json({ message: '获取推荐内容失败', error: error.message });
  }
});

// 获取所有宣教内容（患者端）
router.get('/', authenticate, async (req, res) => {
  try {
    const { category, tag, search } = req.query;
    const query = { status: 'published' };
    
    if (category) {
      query.categories = category;
    }
    
    if (tag) {
      query.tags = tag;
    }
    
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { content: { $regex: search, $options: 'i' } },
      ];
    }
    
    const educations = await Education.find(query)
      .populate('createdBy', 'name')
      .sort({ createdAt: -1 });
    
    res.json(educations);
  } catch (error) {
    res.status(500).json({ message: '获取宣教内容失败', error: error.message });
  }
});

// 获取单个宣教内容
router.get('/:id', authenticate, async (req, res) => {
  try {
    const education = await Education.findById(req.params.id)
      .populate('createdBy', 'name');
    
    if (!education) {
      return res.status(404).json({ message: '内容不存在' });
    }
    
    // 记录阅读
    if (req.user.role === 'patient') {
      const readRecord = await EducationRead.findOne({
        patientId: req.user._id,
        educationId: req.params.id,
      });
      
      if (!readRecord) {
        const newRead = new EducationRead({
          patientId: req.user._id,
          educationId: req.params.id,
          progress: 0,
        });
        await newRead.save();
        
        // 更新阅读数
        education.viewCount += 1;
        await education.save();
      }
    }
    
    res.json(education);
  } catch (error) {
    res.status(500).json({ message: '获取内容详情失败', error: error.message });
  }
});

// 创建宣教内容（管理员）
router.post('/', authenticate, authorize('admin', 'nurse'), async (req, res) => {
  try {
    const {
      title,
      content,
      contentType,
      mediaUrl,
      coverImage,
      categories,
      relatedAdverseEvents,
      treatmentStages,
      tags,
      readingTime,
    } = req.body;
    
    const education = new Education({
      title,
      content,
      contentType: contentType || 'text',
      mediaUrl,
      coverImage,
      categories,
      relatedAdverseEvents,
      treatmentStages,
      tags,
      readingTime,
      createdBy: req.user._id,
    });
    
    await education.save();
    res.status(201).json(education);
  } catch (error) {
    res.status(500).json({ message: '创建内容失败', error: error.message });
  }
});

// 更新宣教内容
router.put('/:id', authenticate, authorize('admin', 'nurse'), async (req, res) => {
  try {
    const education = await Education.findById(req.params.id);
    
    if (!education) {
      return res.status(404).json({ message: '内容不存在' });
    }
    
    Object.assign(education, req.body);
    education.updatedAt = new Date();
    await education.save();
    
    res.json(education);
  } catch (error) {
    res.status(500).json({ message: '更新内容失败', error: error.message });
  }
});

// 更新阅读进度
router.post('/:id/read', authenticate, async (req, res) => {
  try {
    const { progress, isCompleted } = req.body;
    
    if (req.user.role !== 'patient') {
      return res.status(403).json({ message: '只有患者可以记录阅读进度' });
    }
    
    let readRecord = await EducationRead.findOne({
      patientId: req.user._id,
      educationId: req.params.id,
    });
    
    if (!readRecord) {
      readRecord = new EducationRead({
        patientId: req.user._id,
        educationId: req.params.id,
        progress: progress || 0,
        isCompleted: isCompleted || false,
      });
    } else {
      if (progress !== undefined) readRecord.progress = progress;
      if (isCompleted !== undefined) {
        readRecord.isCompleted = isCompleted;
        if (isCompleted) {
          readRecord.readAt = new Date();
        }
      }
    }
    
    await readRecord.save();
    res.json(readRecord);
  } catch (error) {
    res.status(500).json({ message: '更新阅读进度失败', error: error.message });
  }
});

module.exports = router;
