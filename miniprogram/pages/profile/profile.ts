Page({
  data: {
    userInfo: {
      nickName: '云宝妈妈',
      avatarUrl: 'https://tdesign.gtimg.com/miniprogram/images/avatar1.png',
      userId: '10086'
    },
    babies: [
      {
        id: 1,
        name: '小云宝',
        age: '3个月',
        avatarUrl: 'https://tdesign.gtimg.com/miniprogram/images/avatar2.png'
      }
    ]
  },

  onLoad() {
    // 获取用户信息和宝宝信息
    this.getUserInfo();
    this.getBabiesInfo();
  },

  getUserInfo() {
    // 这里应该是从服务器或本地存储获取用户信息的逻辑
    // 目前使用模拟数据
  },

  getBabiesInfo() {
    // 这里应该是从服务器获取宝宝信息的逻辑
    // 目前使用模拟数据
  },

  onEditProfile() {
    wx.navigateTo({
      url: '/pages/profile/edit-profile'
    });
  },

  onBabyDetail(e) {
    const id = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: `/pages/profile/baby-detail?id=${id}`
    });
  },

  onAddBaby() {
    wx.navigateTo({
      url: '/pages/profile/add-baby'
    });
  },

  onLogout() {
    wx.showModal({
      title: '确认退出',
      content: '确定要退出登录吗？',
      success: (res) => {
        if (res.confirm) {
          // 清除登录状态
          wx.clearStorageSync();
          
          // 跳转到登录页
          wx.reLaunch({
            url: '/pages/login/login'
          });
        }
      }
    });
  }
});