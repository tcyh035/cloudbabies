const cloud = require('wx-server-sdk')
cloud.init()

const db = cloud.database()

exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext()

  try {
    const result = await db.collection('users').where({
      _openid: wxContext.OPENID
    }).get()

    if (result.data.length > 0) {
      await db.collection('users').doc(result.data[0]._id).update({
        data: {
          isLogin: false,
          lastLoginTime: new Date()
        }
      })
    }

    return { success: true, message: '退出登录成功' }
  } catch (error) {
    console.error('退出登录失败:', error)
    return { success: false, message: '退出登录失败', error: error.message }
  }
}