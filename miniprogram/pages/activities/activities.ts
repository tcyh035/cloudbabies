Page({
  data: {
    activeTab: 'all',
    currentDate: '2023-09-26',
    summary: {
      feeding: 6,
      diaper: 5,
      sleepHours: 14,
      other: 2
    },
    activities: [
      { 
        id: 1, 
        type: 'feeding', 
        icon: 'milk-tea', 
        title: '喂养记录', 
        description: '母乳喂养 10分钟', 
        time: '10:30' 
      },
      { 
        id: 2, 
        type: 'diaper', 
        icon: 'layers', 
        title: '换尿布', 
        description: '小便', 
        time: '12:15' 
      },
      { 
        id: 3, 
        type: 'sleep', 
        icon: 'bed', 
        title: '睡眠', 
        description: '睡眠时长 2小时30分钟', 
        time: '13:00' 
      },
      { 
        id: 4, 
        type: 'other', 
        icon: 'bath', 
        title: '洗澡', 
        description: '水温 37°C', 
        time: '19:00' 
      }
    ]
  },

  onLoad(options) {
    // 如果有传入类型参数，则切换到对应标签页
    if (options && options.type) {
      this.setData({
        activeTab: options.type
      });
    }
    
    // 获取当前日期
    const today = new Date();
    const dateStr = today.getFullYear() + '-' + 
                   String(today.getMonth() + 1).padStart(2, '0') + '-' + 
                   String(today.getDate()).padStart(2, '0');
    
    this.setData({
      currentDate: dateStr
    });
    
    // 获取活动记录数据
    this.getActivitiesData();
  },

  getActivitiesData() {
    // 这里应该是从服务器获取活动记录数据的逻辑
    // 目前使用模拟数据
    
    // 根据当前标签页筛选数据
    if (this.data.activeTab !== 'all') {
      const filteredActivities = this.data.activities.filter(item => item.type === this.data.activeTab);
      this.setData({
        activities: filteredActivities
      });
    }
  },

  onTabChange(e) {
    this.setData({
      activeTab: e.detail.value
    });
    // 切换标签页后重新获取数据
    this.getActivitiesData();
  },

  onPrevDay() {
    // 切换到前一天
    const date = new Date(this.data.currentDate);
    date.setDate(date.getDate() - 1);
    const dateStr = date.getFullYear() + '-' + 
                   String(date.getMonth() + 1).padStart(2, '0') + '-' + 
                   String(date.getDate()).padStart(2, '0');
    
    this.setData({
      currentDate: dateStr
    });
    
    // 重新获取数据
    this.getActivitiesData();
  },

  onNextDay() {
    // 切换到后一天
    const date = new Date(this.data.currentDate);
    date.setDate(date.getDate() + 1);
    const dateStr = date.getFullYear() + '-' + 
                   String(date.getMonth() + 1).padStart(2, '0') + '-' + 
                   String(date.getDate()).padStart(2, '0');
    
    this.setData({
      currentDate: dateStr
    });
    
    // 重新获取数据
    this.getActivitiesData();
  },

  onSelectDate() {
    // 打开日期选择器
    wx.showActionSheet({
      itemList: ['今天', '昨天', '前天', '选择其他日期'],
      success: (res) => {
        if (res.tapIndex === 0) {
          // 今天
          const today = new Date();
          const dateStr = today.getFullYear() + '-' + 
                         String(today.getMonth() + 1).padStart(2, '0') + '-' + 
                         String(today.getDate()).padStart(2, '0');
          
          this.setData({
            currentDate: dateStr
          });
        } else if (res.tapIndex === 1) {
          // 昨天
          const yesterday = new Date();
          yesterday.setDate(yesterday.getDate() - 1);
          const dateStr = yesterday.getFullYear() + '-' + 
                         String(yesterday.getMonth() + 1).padStart(2, '0') + '-' + 
                         String(yesterday.getDate()).padStart(2, '0');
          
          this.setData({
            currentDate: dateStr
          });
        } else if (res.tapIndex === 2) {
          // 前天
          const dayBeforeYesterday = new Date();
          dayBeforeYesterday.setDate(dayBeforeYesterday.getDate() - 2);
          const dateStr = dayBeforeYesterday.getFullYear() + '-' + 
                         String(dayBeforeYesterday.getMonth() + 1).padStart(2, '0') + '-' + 
                         String(dayBeforeYesterday.getDate()).padStart(2, '0');
          
          this.setData({
            currentDate: dateStr
          });
        } else if (res.tapIndex === 3) {
          // 选择其他日期
          wx.showToast({
            title: '日期选择功能开发中',
            icon: 'none'
          });
        }
        
        // 重新获取数据
        this.getActivitiesData();
      }
    });
  },

  onAddRecord() {
    // 根据当前标签页决定添加的记录类型
    let type = this.data.activeTab;
    if (type === 'all') {
      // 如果是全部标签页，则弹出选择框
      wx.showActionSheet({
        itemList: ['喂养记录', '换尿布记录', '睡眠记录', '其他记录'],
        success: (res) => {
          const types = ['feeding', 'diaper', 'sleep', 'other'];
          type = types[res.tapIndex];
          this.navigateToAddRecord(type);
        }
      });
    } else {
      this.navigateToAddRecord(type);
    }
  },

  navigateToAddRecord(type) {
    wx.navigateTo({
      url: `/pages/activities/add-record?type=${type}&date=${this.data.currentDate}`
    });
  }
});