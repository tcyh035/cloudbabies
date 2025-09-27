const cloud = require('wx-server-sdk')
cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
})

const db = cloud.database()

exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext()
  const { fileId } = event

  console.log('=== 头像上传云函数开始 ===')
  console.log('完整事件参数:', event)
  console.log('上下文信息:', context)
  console.log('云环境:', wxContext)
  console.log('用户openid:', wxContext.OPENID)
  console.log('文件ID:', fileId)
  console.log('文件ID长度:', fileId ? fileId.length : 'undefined')

  try {
    if (!wxContext.OPENID) {
      console.error('用户未登录，无法获取openid')
      return { success: false, message: '用户未登录' }
    }

    if (!fileId) {
      console.error('文件ID为空')
      return { success: false, message: '文件ID不能为空' }
    }

    if (typeof fileId !== 'string' || fileId.length < 10) {
      console.error('文件ID格式无效:', fileId)
      return { success: false, message: '文件ID格式无效' }
    }

    // 获取文件信息
    console.log('开始下载临时文件:', fileId)
    let fileResult
    try {
      fileResult = await cloud.downloadFile({
        fileID: fileId
      })
      console.log('文件下载结果:', fileResult)
    } catch (downloadError) {
      console.error('文件下载异常:', downloadError)
      return { success: false, message: '文件下载失败: ' + downloadError.message }
    }

    if (!fileResult.fileContent) {
      console.error('文件下载失败，结果:', fileResult)
      return { success: false, message: '文件下载失败' }
    }

    console.log('文件下载成功，大小:', fileResult.fileContent.length)

    // 生成新的文件名：使用用户openid
    const newFileName = `${wxContext.OPENID}.jpg`
    const newFilePath = `user-avatars/${newFileName}`

    console.log('准备上传到目标路径:', newFilePath)
    console.log('文件大小:', fileResult.fileContent.length, 'bytes')
    console.log('文件类型:', typeof fileResult.fileContent)

    // 检查文件大小
    if (fileResult.fileContent.length === 0) {
      console.error('文件内容为空')
      return { success: false, message: '文件内容为空' }
    }

    if (fileResult.fileContent.length > 10 * 1024 * 1024) {
      console.error('文件过大:', fileResult.fileContent.length)
      return { success: false, message: '文件过大，请选择10MB以内的图片' }
    }

    // 上传文件到指定位置
    console.log('开始上传文件到云存储...');
    let uploadResult
    try {
      uploadResult = await cloud.uploadFile({
        cloudPath: newFilePath,
        fileContent: fileResult.fileContent
      });

      console.log('文件上传结果:', uploadResult);

      if (!uploadResult.fileID) {
        console.error('文件上传失败，没有返回fileID')
        return { success: false, message: '文件上传失败：没有返回文件ID' }
      }

      console.log('文件上传成功，fileID:', uploadResult.fileID);
    } catch (uploadError) {
      console.error('文件上传异常:', uploadError)
      return {
        success: false,
        message: '文件上传异常: ' + uploadError.message,
        error: uploadError.toString(),
        stack: uploadError.stack
      }
    }

      // 验证文件是否真的上传成功
      try {
        const checkResult = await cloud.getTempFileURL({
          fileID: uploadResult.fileID
        });
        console.log('文件URL验证结果:', checkResult);
      } catch (checkError) {
        console.log('文件URL验证失败:', checkError);
      }

    } catch (uploadError) {
      console.error('文件上传异常:', uploadError);
      return {
        success: false,
        message: '文件上传异常: ' + uploadError.message,
        error: uploadError.toString()
      }
    }

    // 获取新的文件访问链接
    const newFileUrl = uploadResult.fileID
    console.log('新头像文件URL:', newFileUrl)

    // 更新用户头像
    console.log('开始更新用户头像信息')
    const userResult = await db.collection('users').where({
      _openid: wxContext.OPENID
    }).get()

    console.log('查询用户结果:', userResult)

    if (userResult.data.length > 0) {
      const userId = userResult.data[0]._id
      const oldAvatarUrl = userResult.data[0].avatarUrl

      console.log('找到用户，准备更新头像:', { userId, oldAvatarUrl, newAvatarUrl: newFileUrl })

      await db.collection('users').doc(userId).update({
        data: {
          avatarUrl: newFileUrl,
          updateTime: new Date()
        }
      })

      console.log('用户头像更新成功')

      // 删除原文件（如果存在且不是默认头像）
      if (oldAvatarUrl && !oldAvatarUrl.includes('mmbiz.qpic.cn')) {
        console.log('准备删除原头像:', oldAvatarUrl)
        try {
          await cloud.deleteFile({
            fileList: [oldAvatarUrl]
          })
          console.log('原头像删除成功')
        } catch (deleteError) {
          console.log('删除原头像失败:', deleteError)
        }
      }

      return {
        success: true,
        message: '头像上传成功',
        avatarUrl: newFileUrl,
        debug: {
          filePath: newFilePath,
          fileSize: fileResult.fileContent.length
        }
      }
    } else {
      console.error('用户不存在，openid:', wxContext.OPENID)
      return { success: false, message: '用户不存在' }
    }

  } catch (error) {
    console.error('=== 头像上传云函数异常 ===')
    console.error('错误信息:', error.message)
    console.error('错误堆栈:', error.stack)
    console.error('错误类型:', error.constructor.name)
    console.error('完整错误对象:', error)

    return {
      success: false,
      message: '头像上传失败: ' + error.message,
      error: error.message,
      stack: error.stack,
      type: error.constructor.name
    }
  }
}