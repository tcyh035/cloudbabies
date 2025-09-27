const app = getApp<IAppOption>();

interface BabyFormData {
  name: string;
  nickname: string;
  gender: 'male' | 'female' | 'unknown';
  birthDate: string;
  weight: number;
  height: number;
  bloodType: string;
  avatarUrl: string;
}

Page({
  data: {
    formData: {
      name: '',
      nickname: '',
      gender: 'unknown',
      birthDate: '',
      weight: 0,
      height: 0,
      bloodType: '',
      avatarUrl: ''
    } as BabyFormData,
    bloodTypes: ['A型', 'B型', 'AB型', 'O型', '未知'],
    loading: false,
    isFormValid: false
  },

  onLoad() {
    this.validateForm();
  },

  // 表单验证
  validateForm() {
    const { name, birthDate } = this.data.formData;
    const isValid = name.trim() !== '' && birthDate !== '';
    this.setData({ isFormValid: isValid });
  },

  // 姓名输入
  onNameInput(e: any) {
    const name = e.detail.value;
    this.setData({
      'formData.name': name
    });
    this.validateForm();
  },

  // 昵称输入
  onNicknameInput(e: any) {
    const nickname = e.detail.value;
    this.setData({
      'formData.nickname': nickname
    });
  },

  // 性别选择
  onGenderSelect(e: any) {
    const gender = e.currentTarget.dataset.gender as 'male' | 'female' | 'unknown';
    this.setData({
      'formData.gender': gender
    });
  },

  // 出生日期选择
  onBirthDateChange(e: any) {
    const birthDate = e.detail.value;
    this.setData({
      'formData.birthDate': birthDate
    });
    this.validateForm();
  },

  // 体重输入
  onWeightInput(e: any) {
    const weight = parseFloat(e.detail.value) || 0;
    this.setData({
      'formData.weight': weight
    });
  },

  // 身高输入
  onHeightInput(e: any) {
    const height = parseFloat(e.detail.value) || 0;
    this.setData({
      'formData.height': height
    });
  },

  // 血型选择
  onBloodTypeChange(e: any) {
    const bloodType = this.data.bloodTypes[e.detail.value];
    this.setData({
      'formData.bloodType': bloodType
    });
  },

  // 选择头像
  async onChooseAvatar() {
    try {
      // 选择图片
      const chooseResult = await wx.chooseImage({
        count: 1,
        sizeType: ['compressed'],
        sourceType: ['album', 'camera']
      });

      if (chooseResult.tempFilePaths.length > 0) {
        const filePath = chooseResult.tempFilePaths[0];

        // 上传头像
        await this.uploadBabyAvatar(filePath);
      }
    } catch (error) {
      console.error('选择头像失败:', error);
      wx.showToast({
        title: '选择头像失败',
        icon: 'error'
      });
    }
  },

  // 上传宝宝头像
  async uploadBabyAvatar(filePath: string) {
    try {
      wx.showLoading({
        title: '上传中...'
      });

      // 直接上传到云存储
      const fileName = `baby-avatars/${Date.now()}_${Math.random().toString(36).substr(2, 9)}.jpg`;
      const uploadResult = await wx.cloud.uploadFile({
        cloudPath: fileName,
        filePath: filePath
      });

      if (uploadResult.fileID) {
        this.setData({
          'formData.avatarUrl': uploadResult.fileID
        });

        wx.hideLoading();
        wx.showToast({
          title: '头像上传成功',
          icon: 'success'
        });
      } else {
        throw new Error('头像上传失败');
      }
    } catch (error) {
      wx.hideLoading();
      console.error('头像上传失败:', error);
      wx.showToast({
        title: '头像上传失败',
        icon: 'error'
      });
    }
  },

  // 提交表单
  async onSubmit() {
    if (!this.data.isFormValid) {
      wx.showToast({
        title: '请填写必填信息',
        icon: 'error'
      });
      return;
    }

    this.setData({ loading: true });

    try {
      // 调用云函数添加宝宝
      const result = await wx.cloud.callFunction({
        name: 'babyManager',
        data: {
          action: 'addBaby',
          babyData: this.data.formData
        }
      });

      if (result.result.success) {
        wx.showToast({
          title: '添加成功',
          icon: 'success'
        });

        // 延迟返回上一页
        setTimeout(() => {
          wx.navigateBack({
            delta: 1,
            success: () => {
              // 通知上一页刷新数据
              const pages = getCurrentPages();
              const prevPage = pages[pages.length - 2];
              if (prevPage && prevPage.route === 'pages/profile/profile') {
                prevPage.onShow();
              }
            }
          });
        }, 1500);
      } else {
        throw new Error(result.result.message || '添加失败');
      }
    } catch (error) {
      console.error('添加宝宝失败:', error);
      wx.showToast({
        title: error.message || '添加失败，请重试',
        icon: 'error'
      });
    } finally {
      this.setData({ loading: false });
    }
  },

  // 取消
  onCancel() {
    wx.navigateBack({
      delta: 1
    });
  }
});