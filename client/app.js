// app.js
App({
    globalData: {
        userInfo: null,
        token: null,
        baseUrl: 'http://localhost:3000/api', // 开发环境，生产环境需要修改
    },

    onLaunch() {
        // 检查登录状态
        const token = wx.getStorageSync('token');
        if (token) {
            this.globalData.token = token;
            this.getUserInfo();
        }
    },

    // 微信登录
    wxLogin() {
        return new Promise((resolve, reject) => {
            wx.login({
                success: (res) => {
                    if (res.code) {
                        wx.getUserProfile({
                            desc: '用于完善用户资料',
                            success: (userRes) => {
                                // 调用后端登录接口
                                wx.request({
                                    url: `${this.globalData.baseUrl}/auth/wx-login`,
                                    method: 'POST',
                                    data: {
                                        code: res.code,
                                        userInfo: userRes.userInfo,
                                    },
                                    success: (loginRes) => {
                                        if (loginRes.statusCode === 200) {
                                            const { token, user } = loginRes.data;
                                            this.globalData.token = token;
                                            this.globalData.userInfo = user;
                                            wx.setStorageSync('token', token);
                                            wx.setStorageSync('userInfo', user);
                                            resolve({ token, user });
                                        } else {
                                            reject(new Error('登录失败'));
                                        }
                                    },
                                    fail: reject,
                                });
                            },
                            fail: reject,
                        });
                    } else {
                        reject(new Error('获取code失败'));
                    }
                },
                fail: reject,
            });
        });
    },

    // 获取用户信息
    getUserInfo() {
        if (!this.globalData.token) return;

        wx.request({
            url: `${this.globalData.baseUrl}/auth/me`,
            method: 'GET',
            header: {
                Authorization: `Bearer ${this.globalData.token}`,
            },
            success: (res) => {
                if (res.statusCode === 200) {
                    this.globalData.userInfo = res.data;
                    wx.setStorageSync('userInfo', res.data);
                }
            },
        });
    },

    // 统一请求方法
    request(options) {
        return new Promise((resolve, reject) => {
            wx.request({
                url: `${this.globalData.baseUrl}${options.url}`,
                method: options.method || 'GET',
                data: options.data || {},
                header: {
                    'Content-Type': 'application/json',
                    Authorization: this.globalData.token ? `Bearer ${this.globalData.token}` : '',
                    ...options.header,
                },
                success: (res) => {
                    if (res.statusCode === 200 || res.statusCode === 201) {
                        resolve(res.data);
                    } else if (res.statusCode === 401) {
                        // token过期，重新登录
                        this.wxLogin().then(() => {
                            // 重试请求
                            this.request(options).then(resolve).catch(reject);
                        }).catch(reject);
                    } else {
                        reject(new Error(res.data.message || '请求失败'));
                    }
                },
                fail: (err) => {
                    reject(err);
                },
            });
        });
    },
});
