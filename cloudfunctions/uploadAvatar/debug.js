const cloud = require('wx-server-sdk')
cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
})

const db = cloud.database()

exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext()
  const { fileId } = event

  console.log('=== 头像上传调试开始 ===')
  console.log('输入参数:', { fileId, openid: wxContext.OPENID })

  try {
    // 1. 检查基本参数
    if (!wxContext.OPENID) {
      console.error('❌ 用户未登录，无法获取openid')
      return { success: false, message: '用户未登录', step: 'check_openid' }
    }

    if (!fileId) {
      console.error('❌ 文件ID为空')
      return { success: false, message: '文件ID不能为空', step: 'check_fileid' }
    }

    console.log('✅ 基本参数检查通过')

    // 2. 尝试下载临时文件
    console.log('🔄 步骤1: 下载临时文件')
    const fileResult = await cloud.downloadFile({
      fileID: fileId
    })

    if (!fileResult.fileContent) {
      console.error('❌ 临时文件下载失败:', fileResult)
      return { success: false, message: '临时文件下载失败', step: 'download_temp', result: fileResult }
    }

    console.log('✅ 临时文件下载成功，大小:', fileResult.fileContent.length, 'bytes')

    // 3. 检查云存储环境
    console.log('🔄 步骤2: 检查云存储环境')
    try {
      const envInfo = cloud.getWXContext()
      console.log('云环境信息:', {
        env: envInfo.ENV,
        openid: envInfo.OPENID
      })
    } catch (envError) {
      console.error('❌ 获取云环境信息失败:', envError)
    }

    // 4. 尝试直接上传文件
    console.log('🔄 步骤3: 直接上传到user-avatars目录')
    const newFileName = `${wxContext.OPENID}_test_${Date.now()}.jpg`
    const newFilePath = `user-avatars/${newFileName}`

    console.log('目标路径:', newFilePath)

    try {
      const uploadResult = await cloud.uploadFile({
        cloudPath: newFilePath,
        fileContent: fileResult.fileContent
      })

      console.log('✅ 直接上传成功:', uploadResult)

      // 5. 验证文件是否可以访问
      console.log('🔄 步骤4: 验证文件访问')
      try {
        const urlResult = await cloud.getTempFileURL({
          fileID: uploadResult.fileID
        })
        console.log('✅ 文件URL获取成功:', urlResult)
      } catch (urlError) {
        console.log('⚠️ 文件URL获取失败:', urlError)
      }

      // 6. 更新用户信息
      console.log('🔄 步骤5: 更新用户信息')
      const userResult = await db.collection('users').where({
        _openid: wxContext.OPENID
      }).get()

      if (userResult.data.length > 0) {
        const userId = userResult.data[0]._id
        const oldAvatarUrl = userResult.data[0].avatarUrl

        await db.collection('users').doc(userId).update({
          data: {
            avatarUrl: uploadResult.fileID,
            updateTime: new Date()
          }
        })

        console.log('✅ 用户信息更新成功')

        return {
          success: true,
          message: '头像上传调试成功',
          avatarUrl: uploadResult.fileID,
          debug: {
            step: 'debug_success',
            filePath: newFilePath,
            fileSize: fileResult.fileContent.length,
            tempFileId: fileId,
            finalFileId: uploadResult.fileID,
            oldAvatarUrl: oldAvatarUrl
          }
        }
      } else {
        console.error('❌ 用户不存在')
        return { success: false, message: '用户不存在', step: 'user_not_found' }
      }

    } catch (uploadError) {
      console.error('❌ 直接上传失败:', uploadError)
      return {
        success: false,
        message: '直接上传失败: ' + uploadError.message,
        step: 'direct_upload',
        error: uploadError.toString()
      }
    }

  } catch (error) {
    console.error('❌ 调试过程异常:', error)
    return {
      success: false,
      message: '调试异常: ' + error.message,
      step: 'debug_error',
      error: error.toString(),
      stack: error.stack
    }
  } finally {
    console.log('=== 头像上传调试结束 ===')
  }
}