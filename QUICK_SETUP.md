# 🔐 云开发权限快速设置指南

## 📋 设置步骤

### 第一步：开通云开发环境
1. 打开微信开发者工具
2. 点击工具栏"云开发"按钮
3. 选择"开通云开发"
4. 环境名称：`myenv-2ghvekop11272ade`

### 第二步：设置数据库权限

#### 1. users 集合权限
在云开发控制台 → 数据库 → users 集合 → 权限设置 → 自定义：
```json
{
  "read": true,
  "create": "auth.uid != null",
  "update": "auth.uid == doc._openid",
  "delete": "auth.uid == doc._openid"
}
```

#### 2. babies 集合权限
在云开发控制台 → 数据库 → babies 集合 → 权限设置 → 自定义：
```json
{
  "read": "auth.uid == doc._openid",
  "create": "auth.uid != null",
  "update": "auth.uid == doc._openid",
  "delete": "auth.uid == doc._openid"
}
```

### 第三步：设置云存储权限

在云开发控制台 → 存储 → 权限设置 → 自定义：
```json
{
  "read": true,
  "create": "auth.uid != null",
  "update": "auth.uid == resource.custom.userId",
  "delete": "auth.uid == resource.custom.userId"
}
```

### 第四步：部署云函数
1. 右键点击 `cloudfunctions` 目录
2. 选择"上传并部署：云端安装依赖"
3. 依次部署：login、updateUserInfo、getUserInfo、logout

### 第五步：测试权限
1. 启动小程序
2. 尝试登录功能
3. 检查数据库中是否正确创建用户记录
4. 验证读写权限是否正常

## ✅ 权限设置检查清单

- [ ] 云开发环境已开通
- [ ] users 集合权限已设置
- [ ] babies 集合权限已设置
- [ ] 云存储权限已设置
- [ ] 所有云函数已部署
- [ ] 登录功能测试正常
- [ ] 数据读写权限测试正常
- [ ] 文件上传下载测试正常

## 🔍 快速测试命令

### 测试数据库权限
```javascript
// 在小程序控制台执行
wx.cloud.callFunction({
  name: 'getUserInfo'
}).then(res => {
  console.log('用户信息:', res.result)
})

wx.cloud.callFunction({
  name: 'updateUserInfo',
  data: {
    userInfo: {
      nickName: '测试用户',
      avatarUrl: 'https://test.com/avatar.jpg'
    }
  }
}).then(res => {
  console.log('更新结果:', res.result)
})
```

### 测试文件存储权限
```javascript
// 测试文件上传
wx.cloud.uploadFile({
  cloudPath: 'test/avatar.jpg',
  filePath: '本地文件路径'
}).then(res => {
  console.log('上传成功:', res.fileID)
}).catch(err => {
  console.log('上传失败:', err)
})
```

## ⚠️ 注意事项

1. **环境ID必须正确**：确保所有地方使用的环境ID都是 `myenv-2ghvekop11272ade`
2. **权限设置后生效**：权限设置完成后需要等待几分钟才能生效
3. **测试用户登录**：首次测试需要用真实的微信账号登录
4. **错误日志查看**：如果遇到权限错误，查看云开发控制台的日志

## 🆘 常见问题

### Q: 权限设置后还是无法写入数据？
A: 检查以下几点：
- 环境ID是否正确
- 用户是否已登录
- 权限规则是否正确复制
- 是否等待权限生效时间

### Q: 云函数部署失败？
A: 检查以下几点：
- 网络连接是否正常
- wx-server-sdk 版本是否正确
- 云函数代码语法是否正确

### Q: 文件上传失败？
A: 检查以下几点：
- 存储权限是否正确设置
- 文件大小是否超过限制
- 文件路径格式是否正确

完成以上设置后，你的小程序云开发登录功能应该可以正常工作！