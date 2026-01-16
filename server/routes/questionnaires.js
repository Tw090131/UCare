const express = require('express');
const router = express.Router();
const { authenticate, authorize } = require('../middleware/auth');
const { Questionnaire, QuestionnaireResponse } = require('../models/Questionnaire');
const Treatment = require('../models/Treatment');

// 获取问卷列表（患者端：获取可用的问卷）
router.get('/available', authenticate, async (req, res) => {
  try {
    // 获取患者的当前治疗
    const treatments = await Treatment.find({
      patientId: req.user._id,
      status: 'active',
    });
    
    const treatmentTypes = treatments.map(t => t.treatmentType);
    
    // 查找适用的问卷
    const questionnaires = await Questionnaire.find({
      status: 'active',
      $or: [
        { targetGroups: { $in: treatmentTypes } },
        { targetGroups: 'all' },
      ],
    });
    
    res.json(questionnaires);
  } catch (error) {
    res.status(500).json({ message: '获取问卷列表失败', error: error.message });
  }
});

// 获取所有问卷（管理员）
router.get('/', authenticate, authorize('admin', 'nurse'), async (req, res) => {
  try {
    const questionnaires = await Questionnaire.find()
      .populate('createdBy', 'name')
      .sort({ createdAt: -1 });
    
    res.json(questionnaires);
  } catch (error) {
    res.status(500).json({ message: '获取问卷列表失败', error: error.message });
  }
});

// 获取单个问卷
router.get('/:id', authenticate, async (req, res) => {
  try {
    const questionnaire = await Questionnaire.findById(req.params.id);
    
    if (!questionnaire) {
      return res.status(404).json({ message: '问卷不存在' });
    }
    
    res.json(questionnaire);
  } catch (error) {
    res.status(500).json({ message: '获取问卷详情失败', error: error.message });
  }
});

// 创建问卷（管理员）
router.post('/', authenticate, authorize('admin', 'nurse'), async (req, res) => {
  try {
    const {
      name,
      description,
      treatmentStages,
      targetGroups,
      triggerConditions,
      questions,
    } = req.body;
    
    const questionnaire = new Questionnaire({
      name,
      description,
      treatmentStages,
      targetGroups,
      triggerConditions,
      questions,
      createdBy: req.user._id,
    });
    
    await questionnaire.save();
    res.status(201).json(questionnaire);
  } catch (error) {
    res.status(500).json({ message: '创建问卷失败', error: error.message });
  }
});

// 更新问卷
router.put('/:id', authenticate, authorize('admin', 'nurse'), async (req, res) => {
  try {
    const questionnaire = await Questionnaire.findById(req.params.id);
    
    if (!questionnaire) {
      return res.status(404).json({ message: '问卷不存在' });
    }
    
    Object.assign(questionnaire, req.body);
    questionnaire.updatedAt = new Date();
    await questionnaire.save();
    
    res.json(questionnaire);
  } catch (error) {
    res.status(500).json({ message: '更新问卷失败', error: error.message });
  }
});

// 提交问卷回答
router.post('/:id/submit', authenticate, async (req, res) => {
  try {
    const { responses, treatmentId } = req.body;
    const questionnaire = await Questionnaire.findById(req.params.id);
    
    if (!questionnaire) {
      return res.status(404).json({ message: '问卷不存在' });
    }
    
    // 检查是否已经回答过
    const existingResponse = await QuestionnaireResponse.findOne({
      patientId: req.user._id,
      questionnaireId: req.params.id,
      status: 'completed',
    });
    
    if (existingResponse) {
      return res.status(400).json({ message: '您已经回答过此问卷' });
    }
    
    const response = new QuestionnaireResponse({
      patientId: req.user._id,
      questionnaireId: req.params.id,
      treatmentId,
      responses,
      status: 'completed',
      completedAt: new Date(),
    });
    
    await response.save();
    res.status(201).json(response);
  } catch (error) {
    res.status(500).json({ message: '提交问卷失败', error: error.message });
  }
});

// 获取问卷回答记录
router.get('/:id/responses', authenticate, async (req, res) => {
  try {
    const query = { questionnaireId: req.params.id };
    
    if (req.user.role === 'patient') {
      query.patientId = req.user._id;
    } else if (req.query.patientId) {
      query.patientId = req.query.patientId;
    }
    
    const responses = await QuestionnaireResponse.find(query)
      .populate('patientId', 'name')
      .populate('treatmentId', 'regimenName')
      .sort({ completedAt: -1 });
    
    res.json(responses);
  } catch (error) {
    res.status(500).json({ message: '获取回答记录失败', error: error.message });
  }
});

module.exports = router;
