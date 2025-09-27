const cloud = require('wx-server-sdk')
cloud.init()

const db = cloud.database()

exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext()
  const { userInfo } = event

  try {
    if (!wxContext.OPENID) {
      return { success: false, message: '用户未登录' }
    }

    if (!userInfo) {
      return { success: false, message: '用户信息不能为空' }
    }

    // 查找用户
    const userResult = await db.collection('users').where({
      _openid: wxContext.OPENID
    }).get()

    if (userResult.data.length === 0) {
      return { success: false, message: '用户不存在' }
    }

    // 更新用户信息
    const updateData = {
      ...userInfo,
      updateTime: new Date()
    }

    await db.collection('users').doc(userResult.data[0]._id).update({
      data: updateData
    })

    // 获取更新后的用户信息
    const updatedUser = await db.collection('users').doc(userResult.data[0]._id).get()

    return {
      success: true,
      message: '用户信息更新成功',
      userInfo: updatedUser.data
    }

  } catch (error) {
    console.error('更新用户信息失败:', error)
    return { success: false, message: '更新用户信息失败', error: error.message }
  }
}