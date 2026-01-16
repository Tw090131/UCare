const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const User = require('../models/User');

// 微信小程序登录
router.post('/wx-login', async (req, res) => {
  try {
    const { code, userInfo } = req.body;
    
    // TODO: 调用微信API获取openid和session_key
    // const wxResponse = await getWxOpenId(code);
    // const { openid, unionid } = wxResponse;
    
    // 临时模拟
    const openid = `mock_openid_${Date.now()}`;
    
    // 查找或创建用户
    let user = await User.findOne({ openid });
    
    if (!user) {
      user = new User({
        openid,
        nickname: userInfo?.nickName || '用户',
        avatar: userInfo?.avatarUrl || '',
        name: userInfo?.nickName || '用户',
        role: 'patient',
      });
      await user.save();
    } else {
      // 更新用户信息
      if (userInfo) {
        user.nickname = userInfo.nickName || user.nickname;
        user.avatar = userInfo.avatarUrl || user.avatar;
        await user.save();
      }
    }
    
    // 生成JWT token
    const token = jwt.sign(
      { userId: user._id, role: user.role },
      process.env.JWT_SECRET || 'your-secret-key',
      { expiresIn: '30d' }
    );
    
    res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        nickname: user.nickname,
        avatar: user.avatar,
        role: user.role,
      },
    });
  } catch (error) {
    res.status(500).json({ message: '登录失败', error: error.message });
  }
});

// 管理员登录
router.post('/admin-login', async (req, res) => {
  try {
    const { username, password } = req.body;
    
    const user = await User.findOne({ username }).select('+password');
    
    if (!user) {
      return res.status(401).json({ message: '用户名或密码错误' });
    }
    
    if (user.role !== 'admin' && user.role !== 'nurse') {
      return res.status(403).json({ message: '无权访问管理后台' });
    }
    
    const isMatch = await user.comparePassword(password);
    
    if (!isMatch) {
      return res.status(401).json({ message: '用户名或密码错误' });
    }
    
    const token = jwt.sign(
      { userId: user._id, role: user.role },
      process.env.JWT_SECRET || 'your-secret-key',
      { expiresIn: '7d' }
    );
    
    res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        username: user.username,
        role: user.role,
      },
    });
  } catch (error) {
    res.status(500).json({ message: '登录失败', error: error.message });
  }
});

// 获取当前用户信息
router.get('/me', async (req, res) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({ message: '未提供认证令牌' });
    }
    
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key');
    const user = await User.findById(decoded.userId);
    
    if (!user) {
      return res.status(404).json({ message: '用户不存在' });
    }
    
    res.json({
      id: user._id,
      name: user.name,
      nickname: user.nickname,
      avatar: user.avatar,
      role: user.role,
      phone: user.phone,
      diagnosis: user.diagnosis,
      stage: user.stage,
    });
  } catch (error) {
    res.status(401).json({ message: '认证失败', error: error.message });
  }
});

module.exports = router;
