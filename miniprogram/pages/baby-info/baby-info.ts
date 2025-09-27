const app = getApp<IAppOption>();

interface Baby {
  _id: string;
  name: string;
  nickname: string;
  gender: 'male' | 'female' | 'unknown';
  birthDate: string;
  avatarUrl: string;
  weight: number;
  height: number;
  bloodType: string;
  isDefault: boolean;
  ageText: string;
}

Page({
  data: {
    babies: [] as Baby[],
    loading: false
  },

  onLoad() {
    this.loadBabies();
  },

  onShow() {
    this.loadBabies();
  },

  // 加载宝宝列表
  async loadBabies() {
    try {
      const result = await wx.cloud.callFunction({
        name: 'babyManager',
        data: {
          action: 'getBabies'
        }
      });

      if (result.result.success) {
        const babies = result.result.data.map((baby: any) => ({
          ...baby,
          ageText: this.calculateAge(baby.birthDate),
          formattedBirthDate: this.formatDate(baby.birthDate)
        }));

        this.setData({ babies });
      }
    } catch (error) {
      console.error('加载宝宝列表失败:', error);
      wx.showToast({
        title: '加载失败',
        icon: 'error'
      });
    }
  },

  // 格式化出生日期
  formatDate(birthDateStr: string): string {
    const date = new Date(birthDateStr);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}年${month}月${day}日`;
  },

  // 计算年龄
  calculateAge(birthDateStr: string): string {
    const birthDate = new Date(birthDateStr);
    const now = new Date();

    const diffTime = Math.abs(now.getTime() - birthDate.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays < 30) {
      return `${diffDays}天`;
    } else if (diffDays < 365) {
      const months = Math.floor(diffDays / 30);
      const remainingDays = diffDays % 30;
      return remainingDays > 0 ? `${months}个月${remainingDays}天` : `${months}个月`;
    } else {
      const years = Math.floor(diffDays / 365);
      const remainingDays = diffDays % 365;
      const months = Math.floor(remainingDays / 30);
      return months > 0 ? `${years}岁${months}个月` : `${years}岁`;
    }
  },

  // 添加宝宝
  onAddBaby() {
    wx.navigateTo({
      url: '/pages/add-baby/add-baby'
    });
  },

  // 编辑宝宝
  onEditBaby(e: any) {
    const baby = e.currentTarget.dataset.baby;
    // 跳转到编辑页面
    wx.navigateTo({
      url: `/pages/edit-baby/edit-baby?babyId=${baby._id}`
    });
  },

  // 修改宝宝头像
  async onChangeBabyAvatar(e: any) {
    const baby = e.currentTarget.dataset.baby;

    try {
      // 选择图片
      const chooseResult = await wx.chooseImage({
        count: 1,
        sizeType: ['compressed'],
        sourceType: ['album', 'camera']
      });

      if (chooseResult.tempFilePaths.length > 0) {
        const filePath = chooseResult.tempFilePaths[0];

        wx.showLoading({
          title: '上传中...'
        });

        // 上传头像到云存储
        const fileName = `baby-avatars/${baby._id}_${Date.now()}.jpg`;
        const uploadResult = await wx.cloud.uploadFile({
          cloudPath: fileName,
          filePath: filePath
        });

        if (uploadResult.fileID) {
          // 调用云函数更新宝宝头像
          const updateResult = await wx.cloud.callFunction({
            name: 'babyManager',
            data: {
              action: 'updateBaby',
              babyId: baby._id,
              babyData: {
                avatarUrl: uploadResult.fileID
              }
            }
          });

          if (updateResult.result.success) {
            wx.showToast({
              title: '头像更新成功',
              icon: 'success'
            });

            // 重新加载列表
            this.loadBabies();
          } else {
            throw new Error('头像更新失败');
          }
        } else {
          throw new Error('头像上传失败');
        }
      }
    } catch (error) {
      console.error('修改头像失败:', error);
      wx.showToast({
        title: '修改失败',
        icon: 'error'
      });
    } finally {
      wx.hideLoading();
    }
  },

  // 删除宝宝
  async onDeleteBaby(e: any) {
    const babyId = e.currentTarget.dataset.id;
    const baby = this.data.babies.find(b => b._id === babyId);

    if (!baby) return;

    const res = await wx.showModal({
      title: '确认删除',
      content: `确定要删除宝宝"${baby.name}"吗？此操作不可恢复。`,
      confirmText: '删除',
      confirmColor: '#ff4757',
      cancelText: '取消'
    });

    if (res.confirm) {
      try {
        wx.showLoading({
          title: '删除中...'
        });

        const result = await wx.cloud.callFunction({
          name: 'babyManager',
          data: {
            action: 'deleteBaby',
            babyId: babyId
          }
        });

        if (result.result.success) {
          wx.showToast({
            title: '删除成功',
            icon: 'success'
          });

          // 重新加载列表
          this.loadBabies();
        } else {
          throw new Error(result.result.message || '删除失败');
        }
      } catch (error) {
        console.error('删除宝宝失败:', error);
        wx.showToast({
          title: error.message || '删除失败',
          icon: 'error'
        });
      } finally {
        wx.hideLoading();
      }
    }
  },

  // 设置默认宝宝
  async onSetDefault(e: any) {
    const babyId = e.currentTarget.dataset.id;
    const baby = this.data.babies.find(b => b._id === babyId);

    if (!baby) return;

    try {
      wx.showLoading({
        title: '设置中...'
      });

      const result = await wx.cloud.callFunction({
        name: 'babyManager',
        data: {
          action: 'setDefaultBaby',
          babyId: babyId
        }
      });

      if (result.result.success) {
        wx.showToast({
          title: '设置成功',
          icon: 'success'
        });

        // 重新加载列表
        this.loadBabies();
      } else {
        throw new Error(result.result.message || '设置失败');
      }
    } catch (error) {
      console.error('设置默认宝宝失败:', error);
      wx.showToast({
        title: error.message || '设置失败',
        icon: 'error'
      });
    } finally {
      wx.hideLoading();
    }
  }
});