const app = getApp<IAppOption>();

Page({
  data: {
    userInfo: null, // 初始状态未登录
    babies: [],
    isLoggedIn: false,
    // 统计数据
    stats: {
      photoCount: 0,
      growthRecords: 0,
      activityRecords: 0,
      reminders: 0,
      familyMembers: 0,
      shareCount: 0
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
      // 调用云函数获取宝宝列表
      const result = await wx.cloud.callFunction({
        name: 'babyManager',
        data: {
          action: 'getBabies'
        }
      });

      if (result.result.success) {
        this.setData({
          babies: result.result.data
        });

        // 更新统计数据
        this.updateStats(result.result.data);
      }
    } catch (error) {
      console.error('获取宝宝信息失败:', error);
    }
  },

  // 更新统计数据
  updateStats(babies: any[]) {
    // 这里可以根据宝宝的实际情况计算统计数据
    // 目前使用默认值，后续可以根据实际数据计算
    const stats = {
      photoCount: babies.length * 42, // 每个宝宝平均42张照片
      growthRecords: babies.length * 8, // 每个宝宝平均8条成长记录
      activityRecords: babies.length * 62, // 每个宝宝平均62条活动记录
      reminders: babies.length * 3, // 每个宝宝平均3个提醒
      familyMembers: babies.length * 2, // 每个宝宝平均2个家庭成员
      shareCount: babies.length * 4 // 每个宝宝平均4次分享
    };

    this.setData({ stats });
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

      console.log('开始选择图片...');

      // 选择图片
      wx.chooseImage({
        count: 1,
        sizeType: ['compressed'],
        sourceType: ['album', 'camera'],
        success: (res) => {
          console.log('图片选择成功:', res);
          if (!res.tempFilePaths || res.tempFilePaths.length === 0) {
            console.error('选择图片返回空路径');
            wx.showToast({
              title: '选择图片失败',
              icon: 'error'
            });
            return;
          }

          const filePath = res.tempFilePaths[0];
          console.log('选择的文件路径:', filePath);

          // 验证文件路径
          if (!filePath || typeof filePath !== 'string') {
            console.error('无效的文件路径:', filePath);
            wx.showToast({
              title: '文件路径无效',
              icon: 'error'
            });
            return;
          }

          // 检查文件大小限制（微信小程序限制）
          wx.getFileInfo({
            filePath: filePath,
            success: (fileInfo) => {
              console.log('文件信息:', fileInfo);
              if (fileInfo.size > 10 * 1024 * 1024) { // 10MB限制
                wx.showToast({
                  title: '图片太大，请选择10MB以内的图片',
                  icon: 'error'
                });
                return;
              }
              this.processAvatarUpload(filePath);
            },
            fail: (fileError) => {
              console.error('获取文件信息失败:', fileError);
              // 继续尝试上传
              this.processAvatarUpload(filePath);
            }
          });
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

      console.log('开始上传头像，文件路径:', filePath);

      // 检查文件路径有效性
      if (!filePath || typeof filePath !== 'string') {
        throw new Error('无效的文件路径');
      }

      // 先上传到临时目录
      const tempFileName = `temp/avatar_${Date.now()}_${Math.random().toString(36).substr(2, 9)}.jpg`;
      console.log('上传到临时目录:', tempFileName);
      
      const uploadResult = await wx.cloud.uploadFile({
        cloudPath: tempFileName,
        filePath: filePath
      });

      if (!uploadResult.fileID) {
        throw new Error('文件上传失败，未返回文件ID');
      }

      console.log('临时文件上传成功，fileID:', uploadResult.fileID);

      // 调用云函数处理头像，云函数会使用openid重命名文件
      const avatarResult = await wx.cloud.callFunction({
        name: 'uploadAvatar',
        data: {
          fileId: uploadResult.fileID
        }
      });

      console.log('云函数返回结果:', avatarResult);
      console.log('云函数返回的完整数据:', JSON.stringify(avatarResult, null, 2));

      if (avatarResult.result && avatarResult.result.success) {
        console.log('云函数处理成功，新头像URL:', avatarResult.result.avatarUrl);
        
        // 直接更新头像URL
        this.setData({
          'userInfo.avatarUrl': avatarResult.result.avatarUrl
        });

        // 更新全局数据
        const app = getApp<IAppOption>();
        if (app.globalData.userInfo) {
          app.globalData.userInfo.avatarUrl = avatarResult.result.avatarUrl;
        }

        console.log('本地数据更新后:', this.data.userInfo);
        console.log('全局数据更新后:', app.globalData.userInfo);
        
        // 强制刷新头像显示
        setTimeout(() => {
          this.setData({
            'userInfo.avatarUrl': avatarResult.result.avatarUrl
          });
          console.log('强制刷新后的头像URL:', this.data.userInfo.avatarUrl);
          
          // 再次强制刷新，确保界面更新
          this.setData({
            userInfo: {
              ...this.data.userInfo,
              avatarUrl: avatarResult.result.avatarUrl
            }
          });
        }, 200);

        wx.hideLoading();
        wx.showToast({
          title: '头像上传成功',
          icon: 'success'
        });

        // 添加手动刷新机制
        this.refreshAvatarDisplay(avatarResult.result.avatarUrl);

        return avatarResult.result.avatarUrl;
      } else {
        const errorMessage = avatarResult.result?.message || '头像上传失败';
        console.error('云函数处理失败:', errorMessage);
        console.error('云函数返回的错误详情:', avatarResult.result);
        throw new Error(errorMessage);
      }

    } catch (error) {
      wx.hideLoading();
      console.error('头像上传失败:', error);
      
      // 根据错误类型提供更具体的提示
      let errorMessage = '上传失败，请重试';
      if (error.message) {
        if (error.message.includes('网络')) {
          errorMessage = '网络连接失败，请检查网络后重试';
        } else if (error.message.includes('权限')) {
          errorMessage = '权限不足，请重新登录';
        } else if (error.message.includes('文件')) {
          errorMessage = '文件处理失败，请选择其他图片';
        } else {
          errorMessage = error.message;
        }
      }
      
      wx.showToast({
        title: errorMessage,
        icon: 'error',
        duration: 3000
      });
    }
  },

  // 手动刷新头像显示
  refreshAvatarDisplay(avatarUrl: string) {
    console.log('手动刷新头像显示，URL:', avatarUrl);
    
    // 多次尝试更新，确保界面刷新
    for (let i = 0; i < 3; i++) {
      setTimeout(() => {
        this.setData({
          'userInfo.avatarUrl': avatarUrl
        });
        console.log(`第${i + 1}次刷新后的头像URL:`, this.data.userInfo.avatarUrl);
      }, i * 100);
    }
  },

  // 诊断微信开发者工具文件系统问题
  async diagnoseFileSystem() {
    try {
      wx.showLoading({
        title: '诊断中...'
      });

      console.log('开始诊断文件系统...');

      // 检查微信开发者工具环境
      const systemInfo = wx.getSystemInfoSync();
      console.log('系统信息:', systemInfo);

      // 检查云环境
      const wxContext = await wx.cloud.getWXContext();
      console.log('微信上下文:', wxContext);

      // 测试文件系统访问
      try {
        const testFilePath = `${wx.env.USER_DATA_PATH}/test.txt`;
        console.log('测试文件路径:', testFilePath);

        // 测试写入文件
        const fs = wx.getFileSystemManager();
        fs.writeFileSync(testFilePath, 'test content', 'utf8');
        console.log('文件写入成功');

        // 测试读取文件
        const content = fs.readFileSync(testFilePath, 'utf8');
        console.log('文件读取成功:', content);

        // 清理测试文件
        fs.unlinkSync(testFilePath);
        console.log('测试文件清理成功');

        wx.hideLoading();
        wx.showModal({
          title: '诊断完成',
          content: '文件系统正常，可能需要重启微信开发者工具来解决临时文件系统问题',
          showCancel: false
        });
      } catch (fsError) {
        console.error('文件系统测试失败:', fsError);
        wx.hideLoading();
        wx.showModal({
          title: '文件系统问题',
          content: `检测到文件系统错误: ${fsError.message}\n\n建议解决方案:\n1. 完全关闭微信开发者工具\n2. 清除工具缓存和临时文件\n3. 重新打开项目\n4. 如果问题持续，尝试使用真机调试`,
          showCancel: false
        });
      }
    } catch (error) {
      wx.hideLoading();
      console.error('诊断失败:', error);
      wx.showModal({
        title: '诊断失败',
        content: error.message,
        showCancel: false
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
        // 重新获取最新的用户信息确保同步
        const userRes = await wx.cloud.callFunction({
          name: 'getUserInfo'
        });

        if (userRes.result.success && userRes.result.data) {
          // 更新本地用户信息
          this.setData({
            userInfo: userRes.result.data
          });

          // 更新全局用户信息
          app.globalData.userInfo = userRes.result.data;
        } else {
          // 如果获取失败，使用云函数返回的信息
          this.setData({
            userInfo: result.result.userInfo
          });

          app.globalData.userInfo = result.result.userInfo;
        }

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
    const baby = this.data.babies.find(b => b._id === id);

    if (baby) {
      wx.showModal({
        title: baby.name,
        content: `小名：${baby.nickname || '无'}\n性别：${baby.gender === 'male' ? '男孩' : baby.gender === 'female' ? '女孩' : '未知'}\n出生日期：${baby.birthDate}`,
        showCancel: false
      });
    }
  },

  onAddBaby() {
    wx.navigateTo({
      url: '/pages/add-baby/add-baby'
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
    if (this.data.babies.length === 0) {
      wx.showModal({
        title: '暂无宝宝',
        content: '您还没有添加宝宝，是否现在添加？',
        confirmText: '添加',
        cancelText: '取消',
        success: (res) => {
          if (res.confirm) {
            this.onAddBaby();
          }
        }
      });
    } else {
      wx.navigateTo({
        url: '/pages/baby-info/baby-info'
      });
    }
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