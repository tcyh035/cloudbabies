const cloud = require('wx-server-sdk')
cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
})

const db = cloud.database()
const _ = db.command

exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext()
  const { action, babyData, babyId } = event

  console.log('宝宝管理云函数调用:', { action, openid: wxContext.OPENID })

  try {
    if (!wxContext.OPENID) {
      return { success: false, message: '用户未登录' }
    }

    switch (action) {
      case 'addBaby':
        return await addBaby(wxContext.OPENID, babyData)
      case 'getBabies':
        return await getBabies(wxContext.OPENID)
      case 'updateBaby':
        return await updateBaby(wxContext.OPENID, babyId, babyData)
      case 'deleteBaby':
        return await deleteBaby(wxContext.OPENID, babyId)
      case 'setDefaultBaby':
        return await setDefaultBaby(wxContext.OPENID, babyId)
      default:
        return { success: false, message: '不支持的操作' }
    }
  } catch (error) {
    console.error('宝宝管理云函数错误:', error)
    return { success: false, message: error.message }
  }
}

// 添加宝宝
async function addBaby(openid, babyData) {
  try {
    console.log('开始添加宝宝:', babyData)

    // 验证必填字段
    if (!babyData.name || !babyData.birthDate) {
      return { success: false, message: '宝宝姓名和出生日期为必填项' }
    }

    // 检查是否已有默认宝宝
    const existingBabies = await db.collection('babies').where({
      _openid: openid
    }).count()

    const baby = {
      _openid: openid,
      name: babyData.name,
      nickname: babyData.nickname || '',
      gender: babyData.gender || 'unknown',
      birthDate: new Date(babyData.birthDate),
      avatarUrl: babyData.avatarUrl || '',
      bloodType: babyData.bloodType || '',
      weight: babyData.weight || 0,
      height: babyData.height || 0,
      isDefault: existingBabies.total === 0, // 第一个宝宝设为默认
      createTime: new Date(),
      updateTime: new Date()
    }

    const result = await db.collection('babies').add({
      data: baby
    })

    console.log('宝宝添加成功:', result)

    return {
      success: true,
      message: '宝宝添加成功',
      data: {
        _id: result._id,
        ...baby
      }
    }
  } catch (error) {
    console.error('添加宝宝失败:', error)
    return { success: false, message: '添加宝宝失败: ' + error.message }
  }
}

// 获取宝宝列表
async function getBabies(openid) {
  try {
    const result = await db.collection('babies')
      .where({
        _openid: openid
      })
      .orderBy('createTime', 'asc')
      .get()

    // 格式化日期数据
    const babies = result.data.map(baby => ({
      ...baby,
      birthDate: formatDate(baby.birthDate)
    }))

    return {
      success: true,
      data: babies
    }
  } catch (error) {
    console.error('获取宝宝列表失败:', error)
    return { success: false, message: '获取宝宝列表失败' }
  }
}

// 格式化日期函数
function formatDate(date) {
  if (!date) return '';

  // 如果是字符串，尝试解析
  if (typeof date === 'string') {
    // 如果已经包含T，说明是ISO格式，需要格式化
    if (date.includes('T')) {
      const d = new Date(date);
      return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    }
    return date;
  }

  // 如果是Date对象
  if (date instanceof Date) {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  }

  return '';
}

// 更新宝宝信息
async function updateBaby(openid, babyId, babyData) {
  try {
    // 验证宝宝所有权
    const baby = await db.collection('babies').doc(babyId).get()
    if (!baby.data || baby.data._openid !== openid) {
      return { success: false, message: '无权限操作该宝宝信息' }
    }

    const updateData = {
      ...babyData,
      updateTime: new Date()
    }

    // 如果更新出生日期，转换为Date对象
    if (updateData.birthDate && typeof updateData.birthDate === 'string') {
      updateData.birthDate = new Date(updateData.birthDate)
    }

    await db.collection('babies').doc(babyId).update({
      data: updateData
    })

    return {
      success: true,
      message: '宝宝信息更新成功'
    }
  } catch (error) {
    console.error('更新宝宝信息失败:', error)
    return { success: false, message: '更新宝宝信息失败' }
  }
}

// 删除宝宝
async function deleteBaby(openid, babyId) {
  try {
    // 验证宝宝所有权
    const baby = await db.collection('babies').doc(babyId).get()
    if (!baby.data || baby.data._openid !== openid) {
      return { success: false, message: '无权限删除该宝宝' }
    }

    await db.collection('babies').doc(babyId).remove()

    // 如果删除的是默认宝宝，将第一个宝宝设为默认
    if (baby.data.isDefault) {
      const remainingBabies = await db.collection('babies')
        .where({
          _openid: openid
        })
        .get()

      if (remainingBabies.data.length > 0) {
        await db.collection('babies').doc(remainingBabies.data[0]._id).update({
          data: { isDefault: true }
        })
      }
    }

    return {
      success: true,
      message: '宝宝删除成功'
    }
  } catch (error) {
    console.error('删除宝宝失败:', error)
    return { success: false, message: '删除宝宝失败' }
  }
}

// 设置默认宝宝
async function setDefaultBaby(openid, babyId) {
  try {
    // 验证宝宝所有权
    const baby = await db.collection('babies').doc(babyId).get()
    if (!baby.data || baby.data._openid !== openid) {
      return { success: false, message: '无权限操作该宝宝' }
    }

    // 取消所有宝宝的默认状态
    await db.collection('babies')
      .where({
        _openid: openid
      })
      .update({
        data: { isDefault: false }
      })

    // 设置新的默认宝宝
    await db.collection('babies').doc(babyId).update({
      data: { isDefault: true }
    })

    return {
      success: true,
      message: '默认宝宝设置成功'
    }
  } catch (error) {
    console.error('设置默认宝宝失败:', error)
    return { success: false, message: '设置默认宝宝失败' }
  }
}