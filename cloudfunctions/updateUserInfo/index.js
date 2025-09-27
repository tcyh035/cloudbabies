const cloud = require('wx-server-sdk')
cloud.init()

const db = cloud.database()

exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext()
  const { userInfo } = event

  try {
    if (!wxContext.OPENID) {
      return { success: false, message: '获取用户信息失败' }
    }

    // 检查用户是否已存在
    const userResult = await db.collection('users').where({
      _openid: wxContext.OPENID
    }).get()

    const updateData = {
      ...userInfo,
      _openid: wxContext.OPENID, // 确保存储openid
      lastLoginTime: new Date(),
      isLogin: true
    }

    if (userResult.data.length > 0) {
      // 更新现有用户
      const existingUser = userResult.data[0]
      await db.collection('users').doc(existingUser._id).update({
        data: updateData
      })

      // 返回完整的用户信息
      const updatedUser = await db.collection('users').doc(existingUser._id).get()
      return {
        success: true,
        message: '用户信息更新成功',
        userId: existingUser._id,
        userInfo: updatedUser.data
      }
    } else {
      // 创建新用户
      const result = await db.collection('users').add({
        data: {
          ...updateData,
          createTime: new Date()
        }
      })

      // 获取新创建的用户信息
      const newUser = await db.collection('users').doc(result._id).get()
      return {
        success: true,
        message: '用户创建成功',
        userId: result._id,
        userInfo: newUser.data
      }
    }
  } catch (error) {
    console.error('更新用户信息失败:', error)
    return { success: false, message: '更新用户信息失败', error: error.message }
  }
}