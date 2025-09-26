Page({
  data: {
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
    // 页面加载时获取宝宝信息和今日动态
    this.getBabyInfo();
    this.getTodayActivities();
  },

  getBabyInfo() {
    // 这里应该是从服务器获取宝宝信息的逻辑
    // 目前使用模拟数据
  },

  getTodayActivities() {
    // 这里应该是从服务器获取今日动态的逻辑
    // 目前使用模拟数据
  },

  onAddRecord() {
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
    wx.switchTab({
      url: '/pages/activities/activities'
    });
  }
});