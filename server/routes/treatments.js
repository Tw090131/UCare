const express = require('express');
const router = express.Router();
const { authenticate, authorize, checkPatientAccess } = require('../middleware/auth');
const Treatment = require('../models/Treatment');
const moment = require('moment');

// 获取治疗周期列表
router.get('/', authenticate, async (req, res) => {
  try {
    const query = {};
    
    // 患者只能看自己的，管理员和护士可以看所有
    if (req.user.role === 'patient') {
      query.patientId = req.user._id;
    } else if (req.query.patientId) {
      query.patientId = req.query.patientId;
    }
    
    const treatments = await Treatment.find(query)
      .populate('patientId', 'name phone')
      .populate('createdBy', 'name')
      .sort({ createdAt: -1 });
    
    // 计算当前周期和下次治疗日期
    const treatmentsWithCalculated = treatments.map(treatment => {
      const currentCycle = treatment.calculateCurrentCycle();
      const nextDate = treatment.getNextTreatmentDate();
      
      return {
        ...treatment.toObject(),
        calculatedCurrentCycle: currentCycle,
        nextTreatmentDate: nextDate,
      };
    });
    
    res.json(treatmentsWithCalculated);
  } catch (error) {
    res.status(500).json({ message: '获取治疗周期失败', error: error.message });
  }
});

// 获取单个治疗周期详情
router.get('/:id', authenticate, async (req, res) => {
  try {
    const treatment = await Treatment.findById(req.params.id)
      .populate('patientId', 'name phone')
      .populate('createdBy', 'name');
    
    if (!treatment) {
      return res.status(404).json({ message: '治疗周期不存在' });
    }
    
    // 检查权限
    if (req.user.role === 'patient' && treatment.patientId._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: '无权访问' });
    }
    
    const currentCycle = treatment.calculateCurrentCycle();
    const nextDate = treatment.getNextTreatmentDate();
    
    res.json({
      ...treatment.toObject(),
      calculatedCurrentCycle: currentCycle,
      nextTreatmentDate: nextDate,
    });
  } catch (error) {
    res.status(500).json({ message: '获取治疗周期详情失败', error: error.message });
  }
});

// 创建治疗周期（管理员/护士）
router.post('/', authenticate, authorize('admin', 'nurse'), async (req, res) => {
  try {
    const {
      patientId,
      treatmentType,
      regimenName,
      totalCycles,
      cycleLength,
      startDate,
      administrationDay,
    } = req.body;
    
    // 计算周期详情
    const cycles = [];
    const start = new Date(startDate);
    
    for (let i = 1; i <= totalCycles; i++) {
      const cycleStart = new Date(start);
      cycleStart.setDate(start.getDate() + (i - 1) * cycleLength);
      
      const scheduledDate = new Date(cycleStart);
      scheduledDate.setDate(cycleStart.getDate() + (administrationDay || 0));
      
      cycles.push({
        cycleNumber: i,
        scheduledDate,
        status: 'scheduled',
      });
    }
    
    const expectedEndDate = new Date(start);
    expectedEndDate.setDate(start.getDate() + totalCycles * cycleLength);
    
    const treatment = new Treatment({
      patientId,
      treatmentType,
      regimenName,
      totalCycles,
      cycleLength: cycleLength || 21,
      startDate,
      administrationDay: administrationDay || 0,
      expectedEndDate,
      cycles,
      createdBy: req.user._id,
    });
    
    await treatment.save();
    
    res.status(201).json(treatment);
  } catch (error) {
    res.status(500).json({ message: '创建治疗周期失败', error: error.message });
  }
});

// 更新治疗周期
router.put('/:id', authenticate, authorize('admin', 'nurse'), async (req, res) => {
  try {
    const treatment = await Treatment.findById(req.params.id);
    
    if (!treatment) {
      return res.status(404).json({ message: '治疗周期不存在' });
    }
    
    const { status, delays } = req.body;
    
    if (status) treatment.status = status;
    if (delays) {
      treatment.delays = delays;
      // 更新相关周期的日期
    }
    
    treatment.updatedAt = new Date();
    await treatment.save();
    
    res.json(treatment);
  } catch (error) {
    res.status(500).json({ message: '更新治疗周期失败', error: error.message });
  }
});

// 标记周期完成
router.post('/:id/cycles/:cycleNumber/complete', authenticate, authorize('admin', 'nurse'), async (req, res) => {
  try {
    const treatment = await Treatment.findById(req.params.id);
    const cycleNumber = parseInt(req.params.cycleNumber);
    
    if (!treatment) {
      return res.status(404).json({ message: '治疗周期不存在' });
    }
    
    const cycle = treatment.cycles.find(c => c.cycleNumber === cycleNumber);
    
    if (!cycle) {
      return res.status(404).json({ message: '周期不存在' });
    }
    
    cycle.status = 'completed';
    cycle.actualDate = new Date();
    cycle.notes = req.body.notes || cycle.notes;
    
    treatment.currentCycle = Math.max(treatment.currentCycle, cycleNumber);
    
    // 如果所有周期都完成，更新状态
    if (treatment.cycles.every(c => c.status === 'completed')) {
      treatment.status = 'completed';
      treatment.actualEndDate = new Date();
    }
    
    await treatment.save();
    
    res.json(treatment);
  } catch (error) {
    res.status(500).json({ message: '标记周期完成失败', error: error.message });
  }
});

module.exports = router;
