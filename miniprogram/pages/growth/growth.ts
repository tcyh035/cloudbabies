Page({
  data: {
    activeTab: 'height-weight',
    latestData: {
      height: 75.5,
      weight: 9.2,
      headCircumference: 45.3,
      date: '2023-09-25'
    },
    historyRecords: [
      { id: 1, date: '2023-09-25', height: 75.5, weight: 9.2, headCircumference: 45.3 },
      { id: 2, date: '2023-09-10', height: 74.8, weight: 8.9, headCircumference: 45.0 },
      { id: 3, date: '2023-08-25', height: 73.2, weight: 8.5, headCircumference: 44.5 },
      { id: 4, date: '2023-08-10', height: 72.0, weight: 8.1, headCircumference: 44.0 }
    ],
    chartData: {
      height: [72.0, 73.2, 74.8, 75.5],
      weight: [8.1, 8.5, 8.9, 9.2],
      headCircumference: [44.0, 44.5, 45.0, 45.3],
      dates: ['2023-08-10', '2023-08-25', '2023-09-10', '2023-09-25']
    }
  },

  onLoad() {
    // 页面加载时获取成长数据
    this.getGrowthData();
  },

  onReady() {
    // 页面渲染完成后绘制图表
    this.drawChart();
  },

  getGrowthData() {
    // 这里应该是从服务器获取成长数据的逻辑
    // 目前使用模拟数据
  },

  onTabChange(e) {
    this.setData({
      activeTab: e.detail.value
    });
    // 切换标签页后重新绘制图表
    this.drawChart();
  },

  drawChart() {
    // 这里应该是使用图表库绘制成长曲线的逻辑
    // 由于微信小程序不支持直接引入Chart.js等库，这里只是一个示例
    const ctx = wx.createCanvasContext('growthChart');
    
    // 清空画布
    ctx.clearRect(0, 0, 400, 200);
    
    // 绘制坐标轴
    ctx.beginPath();
    ctx.moveTo(50, 20);
    ctx.lineTo(50, 180);
    ctx.lineTo(350, 180);
    ctx.stroke();
    
    // 根据当前标签页选择要绘制的数据
    let data = [];
    let label = '';
    let color = '';
    
    if (this.data.activeTab === 'height-weight') {
      data = this.data.chartData.height;
      label = '身高 (cm)';
      color = '#0052d9';
    } else if (this.data.activeTab === 'head') {
      data = this.data.chartData.headCircumference;
      label = '头围 (cm)';
      color = '#0052d9';
    } else if (this.data.activeTab === 'feeding') {
      // 假设有喂养量数据
      data = [120, 150, 160, 180];
      label = '喂养量 (ml)';
      color = '#0052d9';
    }
    
    // 绘制数据点和连线
    if (data.length > 0) {
      const xStep = 300 / (data.length - 1);
      const yMax = Math.max(...data) * 1.2;
      const yStep = 160 / yMax;
      
      ctx.beginPath();
      ctx.setStrokeStyle(color);
      ctx.setLineWidth(2);
      
      for (let i = 0; i < data.length; i++) {
        const x = 50 + i * xStep;
        const y = 180 - data[i] * yStep;
        
        if (i === 0) {
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }
        
        // 绘制数据点
        ctx.setFillStyle(color);
        ctx.beginPath();
        ctx.arc(x, y, 3, 0, Math.PI * 2);
        ctx.fill();
        
        // 绘制数据值
        ctx.setFillStyle('#333');
        ctx.setTextAlign('center');
        ctx.setFontSize(10);
        ctx.fillText(data[i].toString(), x, y - 10);
      }
      
      ctx.stroke();
      
      // 绘制标签
      ctx.setFillStyle('#666');
      ctx.setTextAlign('center');
      ctx.setFontSize(12);
      ctx.fillText(label, 200, 195);
    }
    
    ctx.draw();
  },

  onRecordDetail(e) {
    const recordId = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: `/pages/growth/record-detail?id=${recordId}&type=${this.data.activeTab}`
    });
  },

  onAddRecord() {
    wx.navigateTo({
      url: `/pages/growth/add-record?type=${this.data.activeTab}`
    });
  },

  onExportData() {
    wx.showLoading({
      title: '导出中...'
    });
    
    // 这里应该是导出数据的逻辑
    setTimeout(() => {
      wx.hideLoading();
      wx.showToast({
        title: '导出成功',
        icon: 'success'
      });
    }, 1500);
  }
});