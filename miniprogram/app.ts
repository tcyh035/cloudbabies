// app.ts
App<IAppOption>({
  globalData: {
    userInfo: null,
    isLoggedIn: false
  },

  onLaunch() {
    // 初始化云开发环境
    wx.cloud.init({
      env: 'myenv-2ghvekop11272ade',
      traceUser: true
    })

    // 展示本地存储能力
    const logs = wx.getStorageSync('logs') || []
    logs.unshift(Date.now())
    wx.setStorageSync('logs', logs)

    // 检查登录状态
    this.checkLoginStatus()
  },

  // 检查登录状态
  async checkLoginStatus() {
    try {
      const res = await wx.cloud.callFunction({
        name: 'getUserInfo'
      })

      if (res.result.success) {
        this.globalData.userInfo = res.result.data
        this.globalData.isLoggedIn = res.result.data.isLogin
      } else {
        this.globalData.isLoggedIn = false
      }
    } catch (error) {
      console.error('检查登录状态失败:', error)
      this.globalData.isLoggedIn = false
    }
  },

  // 用户登录
  async login(userInfo: any) {
    try {
      const res = await wx.cloud.callFunction({
        name: 'updateUserInfo',
        data: { userInfo }
      })

      if (res.result.success) {
        // 使用云函数返回的完整用户信息
        this.globalData.userInfo = {
          ...res.result.userInfo,
          isLogin: true
        }
        this.globalData.isLoggedIn = true
        return { success: true, data: this.globalData.userInfo }
      } else {
        return { success: false, message: res.result.message }
      }
    } catch (error) {
      console.error('登录失败:', error)
      return { success: false, message: '登录失败' }
    }
  },

  // 用户退出登录
  async logout() {
    try {
      await wx.cloud.callFunction({
        name: 'logout'
      })

      this.globalData.userInfo = null
      this.globalData.isLoggedIn = false
      wx.clearStorageSync()

      return { success: true }
    } catch (error) {
      console.error('退出登录失败:', error)
      return { success: false, message: '退出登录失败' }
    }
  }
})