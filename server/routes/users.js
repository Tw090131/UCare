const express = require('express');
const router = express.Router();
const { authenticate, authorize, checkPatientAccess } = require('../middleware/auth');
const User = require('../models/User');

// 获取用户列表（管理员/护士）
router.get('/', authenticate, authorize('admin', 'nurse'), async (req, res) => {
  try {
    const { role, page = 1, limit = 20, search } = req.query;
    const query = { status: 'active' };
    
    if (role) {
      query.role = role;
    }
    
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { phone: { $regex: search, $options: 'i' } },
      ];
    }
    
    const users = await User.find(query)
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .select('-password')
      .sort({ createdAt: -1 });
    
    const total = await User.countDocuments(query);
    
    res.json({
      users,
      total,
      page: parseInt(page),
      limit: parseInt(limit),
      totalPages: Math.ceil(total / limit),
    });
  } catch (error) {
    res.status(500).json({ message: '获取用户列表失败', error: error.message });
  }
});

// 获取单个用户信息
router.get('/:id', authenticate, checkPatientAccess, async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    
    if (!user) {
      return res.status(404).json({ message: '用户不存在' });
    }
    
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: '获取用户信息失败', error: error.message });
  }
});

// 更新用户信息
router.put('/:id', authenticate, checkPatientAccess, async (req, res) => {
  try {
    const { name, phone, age, gender, diagnosis, diagnosisDate, stage } = req.body;
    
    const user = await User.findById(req.params.id);
    
    if (!user) {
      return res.status(404).json({ message: '用户不存在' });
    }
    
    if (name) user.name = name;
    if (phone) user.phone = phone;
    if (age) user.age = age;
    if (gender) user.gender = gender;
    if (diagnosis) user.diagnosis = diagnosis;
    if (diagnosisDate) user.diagnosisDate = diagnosisDate;
    if (stage) user.stage = stage;
    
    user.updatedAt = new Date();
    await user.save();
    
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: '更新用户信息失败', error: error.message });
  }
});

// 创建用户（管理员）
router.post('/', authenticate, authorize('admin', 'nurse'), async (req, res) => {
  try {
    const { name, phone, username, password, role, diagnosis, stage } = req.body;
    
    const user = new User({
      name,
      phone,
      username,
      password,
      role: role || 'patient',
      diagnosis,
      stage,
    });
    
    await user.save();
    
    res.status(201).json({
      id: user._id,
      name: user.name,
      phone: user.phone,
      role: user.role,
    });
  } catch (error) {
    res.status(500).json({ message: '创建用户失败', error: error.message });
  }
});

module.exports = router;
