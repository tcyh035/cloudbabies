Page({
  data: {
    activeTab: 'timeline',
    photoGroups: [
      {
        date: '2023年9月26日',
        photos: [
          { id: 1, url: 'https://tdesign.gtimg.com/miniprogram/images/example1.png', type: 'image' },
          { id: 2, url: 'https://tdesign.gtimg.com/miniprogram/images/example2.png', type: 'image' },
          { id: 3, url: 'https://tdesign.gtimg.com/miniprogram/images/example3.png', type: 'video' },
          { id: 4, url: 'https://tdesign.gtimg.com/miniprogram/images/example4.png', type: 'image' },
          { id: 5, url: 'https://tdesign.gtimg.com/miniprogram/images/example5.png', type: 'image' }
        ]
      },
      {
        date: '2023年9月25日',
        photos: [
          { id: 6, url: 'https://tdesign.gtimg.com/miniprogram/images/example6.png', type: 'image' },
          { id: 7, url: 'https://tdesign.gtimg.com/miniprogram/images/example7.png', type: 'video' },
          { id: 8, url: 'https://tdesign.gtimg.com/miniprogram/images/example8.png', type: 'image' }
        ]
      }
    ],
    albums: [
      { id: 1, name: '日常生活', count: 120, coverUrl: 'https://tdesign.gtimg.com/miniprogram/images/example1.png' },
      { id: 2, name: '成长记录', count: 85, coverUrl: 'https://tdesign.gtimg.com/miniprogram/images/example2.png' },
      { id: 3, name: '户外活动', count: 32, coverUrl: 'https://tdesign.gtimg.com/miniprogram/images/example3.png' },
      { id: 4, name: '家庭聚会', count: 46, coverUrl: 'https://tdesign.gtimg.com/miniprogram/images/example4.png' }
    ],
    events: [
      { id: 1, name: '第一次翻身', date: '2023年3月15日', coverUrl: 'https://tdesign.gtimg.com/miniprogram/images/example5.png' },
      { id: 2, name: '第一次爬行', date: '2023年5月20日', coverUrl: 'https://tdesign.gtimg.com/miniprogram/images/example6.png' },
      { id: 3, name: '第一次站立', date: '2023年7月10日', coverUrl: 'https://tdesign.gtimg.com/miniprogram/images/example7.png' }
    ]
  },

  onLoad() {
    // 页面加载时获取照片数据
    this.getPhotoData();
  },

  getPhotoData() {
    // 这里应该是从服务器获取照片数据的逻辑
    // 目前使用模拟数据
  },

  onTabChange(e) {
    this.setData({
      activeTab: e.detail.value
    });
  },

  onPhotoTap(e) {
    const photoId = e.currentTarget.dataset.id;
    // 查找照片信息
    let selectedPhoto = null;
    for (const group of this.data.photoGroups) {
      const photo = group.photos.find(p => p.id === photoId);
      if (photo) {
        selectedPhoto = photo;
        break;
      }
    }

    if (selectedPhoto) {
      if (selectedPhoto.type === 'video') {
        // 播放视频
        wx.navigateTo({
          url: `/pages/photos/video-player?id=${photoId}`
        });
      } else {
        // 查看图片
        const urls = [];
        for (const group of this.data.photoGroups) {
          for (const photo of group.photos) {
            if (photo.type === 'image') {
              urls.push(photo.url);
            }
          }
        }
        wx.previewImage({
          current: selectedPhoto.url,
          urls: urls
        });
      }
    }
  },

  onAlbumTap(e) {
    const albumId = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: `/pages/photos/album-detail?id=${albumId}`
    });
  },

  onEventTap(e) {
    const eventId = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: `/pages/photos/event-detail?id=${eventId}`
    });
  },

  onAddPhoto() {
    wx.chooseMedia({
      count: 9,
      mediaType: ['image', 'video'],
      sourceType: ['album', 'camera'],
      maxDuration: 30,
      camera: 'back',
      success: (res) => {
        console.log('选择媒体成功', res);
        // 这里应该是上传照片/视频到服务器的逻辑
        wx.showToast({
          title: '上传成功',
          icon: 'success'
        });
      }
    });
  }
});