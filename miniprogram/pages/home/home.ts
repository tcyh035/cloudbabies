const app = getApp<IAppOption>();

Page({
  data: {
    isLoggedIn: false,
    babyInfo: {
      name: '小宝贝',
      age: '8个月12天',
      avatar: 'https://tdesign.gtimg.com/miniprogram/images/avatar1.png'
    },
    todayActivities: [
      { type: 'feeding', title: '喂养记录', description: '母乳喂养 10分钟', time: '10:30' },
      { type: 'diaper', title: '换尿布', description: '小便', time: '12:15' },
      { type: 'sleep', title: '睡眠', description: '睡眠时长 2小时30分钟', time: '13:00-15:30' },
      { type: 'bath', title: '洗澡', description: '水温 37°C', time: '19:00' }
    ]
  },

  onLoad() {
    this.checkLoginStatus();
  },

  onShow() {
    this.checkLoginStatus();
  },

  checkLoginStatus() {
    this.setData({
      isLoggedIn: app.globalData.isLoggedIn
    });

    if (app.globalData.isLoggedIn) {
      this.getBabyInfo();
      this.getTodayActivities();
    }
  },

  getBabyInfo() {
    // 这里应该是从服务器获取宝宝信息的逻辑
    // 目前使用模拟数据
    // TODO: 从云数据库获取宝宝信息
  },

  getTodayActivities() {
    // 这里应该是从服务器获取今日动态的逻辑
    // 目前使用模拟数据
    // TODO: 从云数据库获取今日活动记录
  },

  // 页面导航
  navigateTo(e) {
    const url = e.currentTarget.dataset.url;

    if (!app.globalData.isLoggedIn) {
      wx.showModal({
        title: '提示',
        content: '请先登录',
        showCancel: false,
        success: () => {
          wx.switchTab({
            url: '/pages/profile/profile'
          });
        }
      });
      return;
    }

    if (url.startsWith('/pages/') && url.includes('?')) {
      wx.navigateTo({
        url: url
      });
    } else if (url.startsWith('/pages/')) {
      wx.switchTab({
        url: url
      });
    } else {
      wx.navigateTo({
        url: url
      });
    }
  },

  onAddRecord() {
    if (!app.globalData.isLoggedIn) {
      wx.showModal({
        title: '提示',
        content: '请先登录',
        showCancel: false,
        success: () => {
          wx.switchTab({
            url: '/pages/profile/profile'
          });
        }
      });
      return;
    }

    wx.showActionSheet({
      itemList: ['喂养记录', '换尿布记录', '睡眠记录', '其他记录'],
      success: (res) => {
        const types = ['feeding', 'diaper', 'sleep', 'other'];
        const selectedType = types[res.tapIndex];
        wx.navigateTo({
          url: `/pages/activities/activities?type=${selectedType}&action=add`
        });
      }
    });
  },

  onViewAllActivities() {
    if (!app.globalData.isLoggedIn) {
      wx.showModal({
        title: '提示',
        content: '请先登录',
        showCancel: false,
        success: () => {
          wx.switchTab({
            url: '/pages/profile/profile'
          });
        }
      });
      return;
    }

    wx.switchTab({
      url: '/pages/activities/activities'
    });
  }
});