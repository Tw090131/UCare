const jwt = require('jsonwebtoken');
const User = require('../models/User');

// JWT认证中间件
const authenticate = async (req, res, next) => {
    try {
        const token = req.headers.authorization?.replace('Bearer ', '');

        if (!token) {
            return res.status(401).json({ message: '未提供认证令牌' });
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key');
        const user = await User.findById(decoded.userId);

        if (!user || user.status !== 'active') {
            return res.status(401).json({ message: '用户不存在或已被禁用' });
        }

        req.user = user;
        next();
    } catch (error) {
        res.status(401).json({ message: '认证失败', error: error.message });
    }
};

// 角色权限检查
const authorize = (...roles) => {
    return (req, res, next) => {
        if (!req.user) {
            return res.status(401).json({ message: '未认证' });
        }

        if (!roles.includes(req.user.role)) {
            return res.status(403).json({ message: '权限不足' });
        }

        next();
    };
};

// 患者权限检查（只能访问自己的数据）
const checkPatientAccess = (req, res, next) => {
    if (req.user.role === 'admin' || req.user.role === 'nurse') {
        return next(); // 管理员和护士可以访问所有数据
    }

    // 患者只能访问自己的数据
    if (req.user.role === 'patient' && req.params.patientId) {
        if (req.params.patientId !== req.user._id.toString()) {
            return res.status(403).json({ message: '无权访问其他患者的数据' });
        }
    }

    next();
};

module.exports = {
    authenticate,
    authorize,
    checkPatientAccess,
};
