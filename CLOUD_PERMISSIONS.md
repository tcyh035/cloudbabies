# 云开发权限设置指南

## 🔐 数据库权限设置

### 1. users 集合权限

在云开发控制台中设置 `users` 集合的权限：

**推荐权限设置**：
- **读取权限**: `所有用户可读`
- **写入权限**: `仅创建者可写`

**JSON权限配置**：
```json
{
  "read": true,
  "create": "auth.uid != null",
  "update": "auth.uid == doc._openid",
  "delete": "auth.uid == doc._openid"
}
```

**设置步骤**：
1. 进入云开发控制台
2. 选择"数据库"
3. 点击 `users` 集合
4. 选择"权限设置"标签页
5. 选择"自定义"权限
6. 输入上述JSON配置
7. 点击"确定"

### 2. babies 集合权限

**推荐权限设置**：
- **读取权限**: `所有用户可读`
- **写入权限**: `仅创建者可写`

**JSON权限配置**：
```json
{
  "read": true,
  "create": "auth.uid != null",
  "update": "auth.uid == doc._openid",
  "delete": "auth.uid == doc._openid"
}
```

**设置步骤**：
1. 进入云开发控制台
2. 选择"数据库"
3. 点击 `babies` 集合
4. 选择"权限设置"标签页
5. 选择"自定义"权限
6. 输入上述JSON配置
7. 点击"确定"

### 3. 其他可能需要的集合

#### photos 集合（云相册）
```json
{
  "read": "auth.uid == doc._openid || doc.familyMembers.includes(auth.uid)",
  "create": "auth.uid != null",
  "update": "auth.uid == doc._openid",
  "delete": "auth.uid == doc._openid"
}
```

#### activities 集合（活动记录）
```json
{
  "read": "auth.uid == doc._openid",
  "create": "auth.uid != null",
  "update": "auth.uid == doc._openid",
  "delete": "auth.uid == doc._openid"
}
```

## 📁 云存储（文件存储）权限设置

### 1. 用户头像存储

**存储路径**: `user-avatars/`
**权限设置**:
```json
{
  "read": true,
  "create": "auth.uid != null",
  "update": "auth.uid == resource.custom.userId",
  "delete": "auth.uid == resource.custom.userId"
}
```

### 2. 宝宝照片存储

**存储路径**: `baby-photos/`
**权限设置**:
```json
{
  "read": "auth.uid == resource.custom.userId || resource.custom.isPublic == true",
  "create": "auth.uid != null",
  "update": "auth.uid == resource.custom.userId",
  "delete": "auth.uid == resource.custom.userId"
}
```

### 3. 通用文件存储

**存储路径**: `uploads/`
**权限设置**:
```json
{
  "read": "auth.uid == resource.custom.userId",
  "create": "auth.uid != null",
  "update": "auth.uid == resource.custom.userId",
  "delete": "auth.uid == resource.custom.userId"
}
```

## 🔧 云函数权限设置

### 1. 云函数权限配置

在云函数的 `index.js` 中添加权限检查：

```javascript
// login 云函数
exports.main = async (event, context) => {
  // 所有用户都可以调用login函数
  const wxContext = cloud.getWXContext()

  return {
    openid: wxContext.OPENID,
    appid: wxContext.APPID,
    unionid: wxContext.UNIONID,
  }
}
```

```javascript
// updateUserInfo 云函数
exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext()

  // 检查用户是否已登录
  if (!wxContext.OPENID) {
    return { success: false, message: '用户未登录' }
  }

  // 验证用户信息
  const { userInfo } = event
  if (!userInfo || !userInfo.nickName) {
    return { success: false, message: '用户信息不完整' }
  }

  // 继续原有逻辑...
}
```

## 🎯 权限设置最佳实践

### 1. 最小权限原则
- 只授予必要的权限
- 避免使用"所有用户可写"
- 谨慎使用"自定义"权限

### 2. 数据安全
- 敏感操作需要权限验证
- 实现数据访问控制
- 定期审计权限设置

### 3. 性能优化
- 合理使用数据库索引
- 避免过度复杂的权限规则
- 考虑缓存策略

## 📋 权限设置检查清单

### 数据库权限检查
- [ ] users 集合权限已设置
- [ ] babies 集合权限已设置
- [ ] 其他业务集合权限已设置
- [ ] 权限规则经过测试

### 云存储权限检查
- [ ] 用户头像存储权限已设置
- [ ] 宝宝照片存储权限已设置
- [ ] 通用文件存储权限已设置
- [ ] 上传/下载功能正常

### 云函数权限检查
- [ ] 登录验证正常
- [ ] 用户信息验证正常
- [ ] 错误处理完善
- [ ] 日志记录完整

## 🔍 权限测试步骤

### 1. 数据库权限测试
```javascript
// 测试读取权限
db.collection('users').get().then(res => {
  console.log('读取测试:', res)
})

// 测试写入权限
db.collection('users').add({
  data: { test: 'data' }
}).then(res => {
  console.log('写入测试:', res)
}).catch(err => {
  console.log('写入权限正常拒绝:', err)
})
```

### 2. 文件存储权限测试
```javascript
// 测试文件上传
wx.cloud.uploadFile({
  cloudPath: 'test.txt',
  filePath: '本地文件路径'
}).then(res => {
  console.log('上传测试:', res)
}).catch(err => {
  console.log('上传权限测试:', err)
})

// 测试文件下载
wx.cloud.downloadFile({
  fileID: '文件ID'
}).then(res => {
  console.log('下载测试:', res)
}).catch(err => {
  console.log('下载权限测试:', err)
})
```

## 🚨 常见权限问题

### 1. 权限被拒绝
**错误信息**: `permission denied`
**解决方案**:
- 检查集合权限设置
- 确认用户登录状态
- 验证openid匹配

### 2. 数据库写入失败
**错误信息**: `unauthorized`
**解决方案**:
- 检查写入权限配置
- 确认用户身份验证
- 验证数据格式

### 3. 文件上传失败
**错误信息**: `upload file: permission denied`
**解决方案**:
- 检查存储权限设置
- 确认文件路径格式
- 验证文件大小限制

## 💡 进阶权限设置

### 1. 基于角色的权限控制
```json
{
  "read": "auth.uid != null && doc.roles.includes('admin')",
  "create": "auth.uid != null && doc.roles.includes('editor')",
  "update": "auth.uid == doc._openid || doc.roles.includes('admin')",
  "delete": "auth.uid == doc._openid || doc.roles.includes('admin')"
}
```

### 2. 时间限制的权限控制
```json
{
  "read": "auth.uid != null && doc.expireTime > new Date()",
  "create": "auth.uid != null",
  "update": "auth.uid == doc._openid && doc.expireTime > new Date()",
  "delete": "auth.uid == doc._openid"
}
```

### 3. 基于条件的权限控制
```json
{
  "read": "auth.uid == doc._openid || doc.isPublic == true",
  "create": "auth.uid != null && doc.type == 'user'",
  "update": "auth.uid == doc._openid && doc.status == 'active'",
  "delete": "auth.uid == doc._openid"
}
```

按照这个指南设置权限，可以确保你的小程序数据安全性和用户隐私保护。