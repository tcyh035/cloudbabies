const cloud = require('wx-server-sdk')
cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
})

exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext()
  const { fileId, babyId } = event

  console.log('宝宝头像上传开始:', { fileId, babyId, openid: wxContext.OPENID })

  try {
    if (!wxContext.OPENID) {
      return { success: false, message: '用户未登录' }
    }

    if (!fileId) {
      return { success: false, message: '文件ID不能为空' }
    }

    if (!babyId) {
      return { success: false, message: '宝宝ID不能为空' }
    }

    // 验证宝宝所有权
    const db = cloud.database()
    const baby = await db.collection('babies').doc(babyId).get()

    if (!baby.data || baby.data._openid !== wxContext.OPENID) {
      return { success: false, message: '无权限操作该宝宝' }
    }

    // 下载临时文件
    const fileResult = await cloud.downloadFile({
      fileID: fileId
    })

    if (!fileResult.fileContent) {
      return { success: false, message: '文件下载失败' }
    }

    // 生成新的文件名
    const newFileName = `baby-avatars/${babyId}_${Date.now()}.jpg`

    // 上传到目标位置
    const uploadResult = await cloud.uploadFile({
      cloudPath: newFileName,
      fileContent: fileResult.fileContent
    })

    if (!uploadResult.fileID) {
      return { success: false, message: '文件上传失败' }
    }

    // 获取旧头像URL
    const oldAvatarUrl = baby.data.avatarUrl

    // 更新宝宝头像
    await db.collection('babies').doc(babyId).update({
      data: {
        avatarUrl: uploadResult.fileID,
        updateTime: new Date()
      }
    })

    // 删除旧头像文件（如果存在）
    if (oldAvatarUrl && !oldAvatarUrl.includes('default-baby.png')) {
      try {
        await cloud.deleteFile({
          fileList: [oldAvatarUrl]
        })
      } catch (deleteError) {
        console.log('删除旧头像失败:', deleteError)
      }
    }

    return {
      success: true,
      message: '头像上传成功',
      avatarUrl: uploadResult.fileID
    }

  } catch (error) {
    console.error('宝宝头像上传失败:', error)
    return {
      success: false,
      message: '头像上传失败: ' + error.message
    }
  }
}