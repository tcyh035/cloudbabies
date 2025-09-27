const cloud = require('wx-server-sdk')
cloud.init()

exports.main = async (event, context) => {
  // 获取用户openid
  const wxContext = cloud.getWXContext()

  return {
    openid: wxContext.OPENID,
    appid: wxContext.APPID,
    unionid: wxContext.UNIONID,
  }
}