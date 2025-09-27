const app = getApp<IAppOption>();

Page({
  data: {
    userInfo: null, // 初始状态未登录
    babies: [],
    isLoggedIn: false,
    // Mock统计数据
    stats: {
      photoCount: 128,
      growthRecords: 24,
      activityRecords: 186,
      reminders: 8,
      familyMembers: 3,
      shareCount: 12
    }
  },

  onLoad() {
    this.initPage();
  },

  onShow() {
    this.initPage();
  },

  initPage() {
    // 从全局状态获取登录信息
    this.setData({
      userInfo: app.globalData.userInfo,
      isLoggedIn: app.globalData.isLoggedIn
    });

    if (app.globalData.isLoggedIn) {
      this.getBabiesInfo();
    }
  },

  // 微信登录
  async onLogin() {
    try {
      wx.showLoading({
        title: '登录中...'
      });

      // 先获取openid
      const loginRes = await wx.cloud.callFunction({
        name: 'login'
      });

      if (!loginRes.result || !loginRes.result.openid) {
        throw new Error('获取用户信息失败');
      }

      // 检查用户是否已存在，保留原有信息
      const userRes = await wx.cloud.callFunction({
        name: 'getUserInfo'
      });

      let userInfo;
      if (userRes.result.success && userRes.result.data) {
        // 用户已存在，使用原有信息
        userInfo = {
          nickName: userRes.result.data.nickName || '微信用户',
          avatarUrl: userRes.result.data.avatarUrl || 'https://mmbiz.qpic.cn/mmbiz/icTdbqWNOwNRna42FI242Lcia07jQodd2FJGIYQfG0LAJGFxM4FbnQP6yfMxBgJ0F3YRqJCJ1aPAK2dQagdusBZg/0',
          gender: userRes.result.data.gender || 0,
          country: userRes.result.data.country || '',
          province: userRes.result.data.province || '',
          city: userRes.result.data.city || ''
        };
      } else {
        // 新用户，使用默认信息
        userInfo = {
          nickName: '微信用户',
          avatarUrl: 'https://mmbiz.qpic.cn/mmbiz/icTdbqWNOwNRna42FI242Lcia07jQodd2FJGIYQfG0LAJGFxM4FbnQP6yfMxBgJ0F3YRqJCJ1aPAK2dQagdusBZg/0',
          gender: 0,
          country: '',
          province: '',
          city: ''
        };
      }

      const updateRes = await app.login(userInfo);

      if (updateRes.success) {
        this.setData({
          userInfo: updateRes.data,
          isLoggedIn: true
        });

        wx.hideLoading();
        wx.showToast({
          title: '登录成功',
          icon: 'success'
        });

        this.getBabiesInfo();
      } else {
        throw new Error(updateRes.message || '登录失败');
      }
    } catch (error) {
      wx.hideLoading();
      console.error('登录失败:', error);
      wx.showToast({
        title: '登录失败，请重试',
        icon: 'error'
      });
    }
  },

  async getBabiesInfo() {
    if (!this.data.userInfo) return;

    try {
      const db = wx.cloud.database();
      const res = await db.collection('babies').where({
        _openid: app.globalData.userInfo._openid
      }).get();

      this.setData({
        babies: res.data
      });
    } catch (error) {
      console.error('获取宝宝信息失败:', error);
    }
  },

  // 头像上传
  async onAvatarUpload() {
    try {
      // 检查是否已登录
      if (!this.data.isLoggedIn || !this.data.userInfo) {
        wx.showToast({
          title: '请先登录',
          icon: 'error'
        });
        return;
      }

      // 选择图片
      const chooseResult = await wx.chooseImage({
        count: 1,
        sizeType: ['compressed'],
        sourceType: ['album', 'camera'],
        success: (res) => {
          if (res.tempFilePaths.length === 0) {
            return;
          }
          this.processAvatarUpload(res.tempFilePaths[0]);
        },
        fail: (error) => {
          console.error('选择图片失败:', error);
          wx.showToast({
            title: '选择图片失败',
            icon: 'error'
          });
        }
      });

    } catch (error) {
      console.error('头像上传失败:', error);
      wx.showToast({
        title: '上传失败，请重试',
        icon: 'error'
      });
    }
  },

  // 处理头像上传
  async processAvatarUpload(filePath: string) {
    try {
      wx.showLoading({
        title: '上传中...'
      });

      // 先上传到临时存储
      const tempUploadResult = await wx.cloud.uploadFile({
        cloudPath: `temp/${Date.now()}-${filePath.split('/').pop()}`,
        filePath: filePath
      });

      // 调用云函数处理头像
      const avatarResult = await wx.cloud.callFunction({
        name: 'uploadAvatar',
        data: {
          fileId: tempUploadResult.fileID
        }
      });

      if (avatarResult.result.success) {
        // 更新本地用户信息
        this.setData({
          'userInfo.avatarUrl': avatarResult.result.avatarUrl
        });

        // 更新全局用户信息
        if (app.globalData.userInfo) {
          app.globalData.userInfo.avatarUrl = avatarResult.result.avatarUrl;
        }

        wx.hideLoading();
        wx.showToast({
          title: '头像上传成功',
          icon: 'success'
        });
      } else {
        throw new Error(avatarResult.result.message || '头像上传失败');
      }

    } catch (error) {
      wx.hideLoading();
      console.error('头像上传失败:', error);
      wx.showToast({
        title: '上传失败，请重试',
        icon: 'error'
      });
    }
  },

  // 编辑资料
  onEditProfile() {
    wx.showModal({
      title: '修改昵称',
      editable: true,
      placeholderText: '请输入新昵称',
      confirmText: '确定',
      cancelText: '取消',
      success: (res) => {
        if (res.confirm && res.content && res.content.trim()) {
          this.updateUserProfile({
            nickName: res.content.trim()
          });
        } else if (res.confirm && (!res.content || !res.content.trim())) {
          wx.showToast({
            title: '昵称不能为空',
            icon: 'error'
          });
        }
      }
    });
  },

  // 更新用户资料
  async updateUserProfile(userInfo: any) {
    try {
      wx.showLoading({
        title: '更新中...'
      });

      const result = await wx.cloud.callFunction({
        name: 'updateUserProfile',
        data: {
          userInfo: userInfo
        }
      });

      if (result.result.success) {
        // 更新本地用户信息
        this.setData({
          userInfo: result.result.userInfo
        });

        // 更新全局用户信息
        app.globalData.userInfo = result.result.userInfo;

        wx.hideLoading();
        wx.showToast({
          title: '更新成功',
          icon: 'success'
        });
      } else {
        throw new Error(result.result.message || '更新失败');
      }

    } catch (error) {
      wx.hideLoading();
      console.error('更新用户信息失败:', error);
      wx.showToast({
        title: '更新失败，请重试',
        icon: 'error'
      });
    }
  },

  onBabyDetail(e) {
    const id = e.currentTarget.dataset.id;
    wx.showToast({
      title: '宝宝详情功能开发中',
      icon: 'none'
    });
  },

  onAddBaby() {
    wx.showModal({
      title: '添加宝宝',
      content: '添加宝宝功能正在开发中',
      showCancel: false
    });
  },

  // 查看更多统计
  onViewMoreStats() {
    wx.showToast({
      title: '统计详情功能开发中',
      icon: 'none'
    });
  },

  // 宝宝信息管理
  onBabyInfo() {
    wx.showToast({
      title: '宝宝信息管理功能开发中',
      icon: 'none'
    });
  },

  // 通用设置
  onGeneralSettings() {
    wx.showToast({
      title: '通用设置功能开发中',
      icon: 'none'
    });
  },

  // 消息通知
  onNotifications() {
    wx.showToast({
      title: '消息通知功能开发中',
      icon: 'none'
    });
  },

  // 功能菜单点击事件
  onFamilySharing() {
    wx.showToast({
      title: '家庭共享功能开发中',
      icon: 'none'
    });
  },

  onDataBackup() {
    wx.showToast({
      title: '数据备份功能开发中',
      icon: 'none'
    });
  },

  onPrivacySettings() {
    wx.showToast({
      title: '隐私设置功能开发中',
      icon: 'none'
    });
  },

  onHelp() {
    wx.showModal({
      title: '使用帮助',
      content: '如有使用问题，请联系客服',
      showCancel: false
    });
  },

  onFeedback() {
    wx.showModal({
      title: '意见反馈',
      content: '感谢您的反馈，我们会认真处理',
      showCancel: false
    });
  },

  onAbout() {
    wx.showModal({
      title: '关于云上宝宝',
      content: '云上宝宝 v1.0.0\n一款专业的宝宝成长管理小程序',
      showCancel: false
    });
  },

  async onLogout() {
    try {
      const res = await wx.showModal({
        title: '确认退出',
        content: '确定要退出登录吗？',
        showCancel: true
      });

      if (res.confirm) {
        const logoutRes = await app.logout();

        if (logoutRes.success) {
          this.setData({
            userInfo: null,
            isLoggedIn: false,
            babies: []
          });

          wx.showToast({
            title: '退出成功',
            icon: 'success'
          });
        } else {
          wx.showToast({
            title: '退出失败',
            icon: 'error'
          });
        }
      }
    } catch (error) {
      console.error('退出登录失败:', error);
      wx.showToast({
        title: '退出失败',
        icon: 'error'
      });
    }
  }
});