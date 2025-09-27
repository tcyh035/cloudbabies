const cloud = require('wx-server-sdk')
cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
})

exports.main = async (event, context) => {
  console.log('=== 测试头像上传云函数 ===')

  try {
    // 1. 检查云环境
    const wxContext = cloud.getWXContext()
    console.log('云环境信息:', wxContext)

    // 2. 测试创建user-avatars目录
    console.log('测试文件上传到user-avatars目录...')

    const testContent = Buffer.from('test image content')
    const testFileName = `user-avatars/test_${Date.now()}.txt`

    const uploadResult = await cloud.uploadFile({
      cloudPath: testFileName,
      fileContent: testContent
    })

    console.log('测试文件上传结果:', uploadResult)

    // 3. 测试文件访问
    try {
      const urlResult = await cloud.getTempFileURL({
        fileID: uploadResult.fileID
      })
      console.log('测试文件URL:', urlResult)
    } catch (urlError) {
      console.log('获取URL失败:', urlError)
    }

    return {
      success: true,
      message: '测试成功',
      testFileId: uploadResult.fileID,
      testPath: testFileName,
      env: wxContext.ENV
    }

  } catch (error) {
    console.error('测试失败:', error)
    return {
      success: false,
      message: '测试失败: ' + error.message,
      error: error.toString()
    }
  }
}