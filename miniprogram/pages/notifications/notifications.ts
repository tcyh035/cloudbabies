Page({
  data: {
    activeTab: 'reminders',
    todayReminders: [
      {
        id: 1,
        title: '喂奶提醒',
        time: '14:30',
        repeat: '每3小时',
        icon: 'alarm'
      },
      {
        id: 2,
        title: '疫苗接种',
        time: '16:00',
        repeat: '一次性',
        icon: 'help-circle'
      }
    ],
    futureReminders: [
      {
        id: 3,
        title: '体检预约',
        date: '2023-09-30',
        time: '10:00',
        repeat: '一次性',
        icon: 'calendar'
      },
      {
        id: 4,
        title: '换尿布提醒',
        date: '2023-09-27',
        time: '全天',
        repeat: '每2小时',
        icon: 'alarm'
      }
    ],
    notifications: [],
    notificationGroups: [
      {
        date: '今天',
        items: [
          {
            id: 1,
            title: '系统通知',
            content: '您的宝宝今天已经3个月大了，可以开始添加辅食啦！',
            time: '10:30',
            icon: 'notification'
          }
        ]
      },
      {
        date: '昨天',
        items: [
          {
            id: 2,
            title: '系统通知',
            content: '您的宝宝成长数据已生成本周报告，点击查看详情',
            time: '08:15',
            icon: 'chart'
          }
        ]
      }
    ],
    rightSwipeActions: [
      {
        text: '编辑',
        className: 'edit-btn',
        style: 'background-color: #44A1FF',
      },
      {
        text: '删除',
        className: 'delete-btn',
        style: 'background-color: #E34D59',
      }
    ]
  },

  onLoad() {
    // 获取提醒和通知数据
    this.getRemindersData();
    this.getNotificationsData();
  },

  getRemindersData() {
    // 这里应该是从服务器获取提醒数据的逻辑
    // 目前使用模拟数据
  },

  getNotificationsData() {
    // 这里应该是从服务器获取通知数据的逻辑
    // 目前使用模拟数据
    
    // 合并所有通知到一个数组中
    let allNotifications = [];
    this.data.notificationGroups.forEach(group => {
      allNotifications = allNotifications.concat(group.items);
    });
    
    this.setData({
      notifications: allNotifications
    });
  },

  onTabChange(e) {
    this.setData({
      activeTab: e.detail.value
    });
  },

  onReminderDetail(e) {
    const id = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: `/pages/notifications/reminder-detail?id=${id}`
    });
  },

  onNotificationDetail(e) {
    const id = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: `/pages/notifications/notification-detail?id=${id}`
    });
  },

  onAddReminder() {
    wx.navigateTo({
      url: '/pages/notifications/add-reminder'
    });
  },

  onSwipeReminderClick(e) {
    const { index } = e.detail;
    const id = e.currentTarget.dataset.id;
    
    if (index === 0) {
      // 编辑提醒
      wx.navigateTo({
        url: `/pages/notifications/edit-reminder?id=${id}`
      });
    } else if (index === 1) {
      // 删除提醒
      wx.showModal({
        title: '确认删除',
        content: '确定要删除这条提醒吗？',
        success: (res) => {
          if (res.confirm) {
            // 删除提醒的逻辑
            wx.showToast({
              title: '删除成功',
              icon: 'success'
            });
            
            // 重新获取数据
            this.getRemindersData();
          }
        }
      });
    }
  }
});