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
      return {
        success: true,
        data: result.data[0],
        message: '获取用户信息成功'
      }
    } else {
      return {
        success: false,
        message: '用户不存在',
        data: null
      }
    }
  } catch (error) {
    console.error('获取用户信息失败:', error)
    return { success: false, message: '获取用户信息失败', error: error.message }
  }
}