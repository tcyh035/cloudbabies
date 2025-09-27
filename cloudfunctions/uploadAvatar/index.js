const cloud = require('wx-server-sdk')
cloud.init()

const db = cloud.database()

exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext()
  const { fileId } = event

  try {
    if (!wxContext.OPENID) {
      return { success: false, message: '用户未登录' }
    }

    if (!fileId) {
      return { success: false, message: '文件ID不能为空' }
    }

    // 获取文件信息
    const fileResult = await cloud.downloadFile({
      fileID: fileId
    })

    if (!fileResult.fileContent) {
      return { success: false, message: '文件下载失败' }
    }

    // 生成新的文件名：使用用户openid
    const newFileName = `${wxContext.OPENID}.jpg`
    const newFilePath = `user-avatars/${newFileName}`

    // 上传文件到指定位置
    const uploadResult = await cloud.uploadFile({
      cloudPath: newFilePath,
      fileContent: fileResult.fileContent
    })

    // 获取新的文件访问链接
    const newFileUrl = uploadResult.fileID

    // 更新用户头像
    const userResult = await db.collection('users').where({
      _openid: wxContext.OPENID
    }).get()

    if (userResult.data.length > 0) {
      await db.collection('users').doc(userResult.data[0]._id).update({
        data: {
          avatarUrl: newFileUrl,
          updateTime: new Date()
        }
      })

      // 删除原文件（如果存在且不是默认头像）
      if (userResult.data[0].avatarUrl &&
          !userResult.data[0].avatarUrl.includes('mmbiz.qpic.cn')) {
        try {
          await cloud.deleteFile({
            fileList: [userResult.data[0].avatarUrl]
          })
        } catch (deleteError) {
          console.log('删除原头像失败:', deleteError)
        }
      }

      return {
        success: true,
        message: '头像上传成功',
        avatarUrl: newFileUrl
      }
    } else {
      return { success: false, message: '用户不存在' }
    }

  } catch (error) {
    console.error('头像上传失败:', error)
    return { success: false, message: '头像上传失败', error: error.message }
  }
}