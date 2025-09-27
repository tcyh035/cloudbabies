const app = getApp<IAppOption>();

interface BabyFormData {
  name: string;
  nickname: string;
  gender: 'male' | 'female' | 'unknown';
  birthDate: string;
  weight: number;
  height: number;
  bloodType: string;
}

Page({
  data: {
    babyId: '',
    formData: {
      name: '',
      nickname: '',
      gender: 'unknown',
      birthDate: '',
      weight: 0,
      height: 0,
      bloodType: ''
    } as BabyFormData,
    bloodTypes: ['A型', 'B型', 'AB型', 'O型', '未知'],
    loading: false,
    isFormValid: false
  },

  onLoad(options: any) {
    const { babyId } = options;
    if (babyId) {
      this.setData({ babyId });
      this.loadBabyData(babyId);
    }
  },

  // 格式化日期为YYYY-MM-DD格式
  formatDateString(dateStr: string): string {
    const date = new Date(dateStr);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  },

  // 加载宝宝数据
  async loadBabyData(babyId: string) {
    try {
      wx.showLoading({
        title: '加载中...'
      });

      const result = await wx.cloud.callFunction({
        name: 'babyManager',
        data: {
          action: 'getBabies'
        }
      });

      if (result.result.success) {
        const baby = result.result.data.find((b: any) => b._id === babyId);
        if (baby) {
          this.setData({
            formData: {
              name: baby.name,
              nickname: baby.nickname,
              gender: baby.gender,
              birthDate: this.formatDateString(baby.birthDate),
              weight: baby.weight,
              height: baby.height,
              bloodType: baby.bloodType
            }
          });
          this.validateForm();
        }
      }
    } catch (error) {
      console.error('加载宝宝数据失败:', error);
      wx.showToast({
        title: '加载失败',
        icon: 'error'
      });
    } finally {
      wx.hideLoading();
    }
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
      // 调用云函数更新宝宝信息
      const result = await wx.cloud.callFunction({
        name: 'babyManager',
        data: {
          action: 'updateBaby',
          babyId: this.data.babyId,
          babyData: this.data.formData
        }
      });

      if (result.result.success) {
        wx.showToast({
          title: '保存成功',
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
              if (prevPage && prevPage.route === 'pages/baby-info/baby-info') {
                prevPage.onShow();
              }
            }
          });
        }, 1500);
      } else {
        throw new Error(result.result.message || '保存失败');
      }
    } catch (error) {
      console.error('更新宝宝信息失败:', error);
      wx.showToast({
        title: error.message || '保存失败，请重试',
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