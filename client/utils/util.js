// utils/util.js

// 格式化日期
const formatTime = (date, format = 'YYYY-MM-DD HH:mm') => {
    const year = date.getFullYear();
    const month = date.getMonth() + 1;
    const day = date.getDate();
    const hour = date.getHours();
    const minute = date.getMinutes();

    const formatNumber = (n) => {
        const s = n.toString();
        return s[1] ? s : `0${s}`;
    };

    if (format === 'YYYY-MM-DD') {
        return `${year}-${formatNumber(month)}-${formatNumber(day)}`;
    } else if (format === 'MM-DD') {
        return `${formatNumber(month)}-${formatNumber(day)}`;
    } else if (format === 'HH:mm') {
        return `${formatNumber(hour)}:${formatNumber(minute)}`;
    }

    return `${year}-${formatNumber(month)}-${formatNumber(day)} ${formatNumber(hour)}:${formatNumber(minute)}`;
};

// 格式化相对时间
const formatRelativeTime = (date) => {
    const now = new Date();
    const diff = now - new Date(date);
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (minutes < 1) {
        return '刚刚';
    } else if (minutes < 60) {
        return `${minutes}分钟前`;
    } else if (hours < 24) {
        return `${hours}小时前`;
    } else if (days < 7) {
        return `${days}天前`;
    } else {
        return formatTime(new Date(date), 'YYYY-MM-DD');
    }
};

// 获取治疗类型中文
const getTreatmentTypeName = (type) => {
    const map = {
        chemotherapy: '化疗',
        endocrine: '内分泌',
        targeted: '靶向',
    };
    return map[type] || type;
};

// 获取不良反应类型中文
const getAdverseEventTypeName = (type) => {
    const map = {
        nausea_vomiting: '恶心呕吐',
        diarrhea: '腹泻',
        constipation: '便秘',
        oral_ulcer: '口腔溃疡',
        fatigue: '乏力',
        fever: '发热',
        joint_pain: '关节痛',
        mood_change: '情绪变化',
        hair_loss: '脱发',
        hot_flash: '潮热',
        insomnia: '失眠',
        other: '其他',
    };
    return map[type] || type;
};

// 获取严重程度中文
const getSeverityName = (severity) => {
    const map = {
        mild: '轻度',
        moderate: '中度',
        severe: '重度',
    };
    return map[severity] || severity;
};

// 显示提示
const showToast = (title, icon = 'none') => {
    wx.showToast({
        title,
        icon,
        duration: 2000,
    });
};

// 显示加载
const showLoading = (title = '加载中...') => {
    wx.showLoading({
        title,
        mask: true,
    });
};

// 隐藏加载
const hideLoading = () => {
    wx.hideLoading();
};

module.exports = {
    formatTime,
    formatRelativeTime,
    getTreatmentTypeName,
    getAdverseEventTypeName,
    getSeverityName,
    showToast,
    showLoading,
    hideLoading,
};
