const cloud = require('wx-server-sdk')
cloud.init()

const db = cloud.database()

exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext()
  const { userInfo } = event

  try {
    // 检查用户是否已存在
    const userResult = await db.collection('users').where({
      _openid: wxContext.OPENID
    }).get()

    const updateData = {
      ...userInfo,
      lastLoginTime: new Date(),
      isLogin: true
    }

    if (userResult.data.length > 0) {
      // 更新现有用户
      await db.collection('users').doc(userResult.data[0]._id).update({
        data: updateData
      })
      return { success: true, message: '用户信息更新成功', userId: userResult.data[0]._id }
    } else {
      // 创建新用户
      const result = await db.collection('users').add({
        data: {
          ...updateData,
          createTime: new Date()
        }
      })
      return { success: true, message: '用户创建成功', userId: result._id }
    }
  } catch (error) {
    console.error('更新用户信息失败:', error)
    return { success: false, message: '更新用户信息失败', error: error.message }
  }
}