# 云开发登录功能实施指南

## 前置条件

1. **开通云开发环境**
   - 在微信开发者工具中，点击"云开发"，开通云开发环境
   - 环境ID：`myenv-2ghvekop11272ade`（已在代码中使用）

2. **配置云开发**
   - 在 `project.config.json` 中添加云开发配置
   - 确保小程序已开通云开发权限

## 第一步：创建数据库集合

### users 集合
- **集合名称**: `users`
- **权限**: 所有用户可读，仅创建者可写
- **字段结构**:
  ```json
  {
    "_id": "自动生成",
    "_openid": "用户openid",
    "nickName": "string",
    "avatarUrl": "string",
    "gender": "number",
    "country": "string",
    "province": "string",
    "city": "string",
    "createTime": "timestamp",
    "lastLoginTime": "timestamp",
    "isLogin": "boolean"
  }
  ```

### babies 集合
- **集合名称**: `babies`
- **权限**: 所有用户可读，仅创建者可写
- **字段结构**:
  ```json
  {
    "_id": "自动生成",
    "_openid": "家长openid",
    "name": "string",
    "birthday": "string",
    "gender": "string",
    "avatarUrl": "string",
    "createTime": "timestamp"
  }
  ```

## 第二步：创建云函数

### 1. login 云函数
**文件路径**: `cloudfunctions/login/package.json`
```json
{
  "name": "login",
  "version": "1.0.0",
  "description": "获取用户openid并登录",
  "main": "index.js",
  "dependencies": {
    "wx-server-sdk": "~2.6.3"
  }
}
```

**文件路径**: `cloudfunctions/login/index.js`
```javascript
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
```

### 2. updateUserInfo 云函数
**文件路径**: `cloudfunctions/updateUserInfo/package.json`
```json
{
  "name": "updateUserInfo",
  "version": "1.0.0",
  "description": "更新用户信息",
  "main": "index.js",
  "dependencies": {
    "wx-server-sdk": "~2.6.3"
  }
}
```

**文件路径**: `cloudfunctions/updateUserInfo/index.js`
```javascript
const cloud = require('wx-server-sdk')
cloud.init()

const db = cloud.database()

exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext()
  const { userInfo } = event

  try {
    // 检查用户是否已存在
    const userResult = await db.collection('users').where({
      _openid: wxContext.OPENID
    }).get()

    const updateData = {
      ...userInfo,
      lastLoginTime: new Date(),
      isLogin: true
    }

    if (userResult.data.length > 0) {
      // 更新现有用户
      await db.collection('users').doc(userResult.data[0]._id).update({
        data: updateData
      })
      return { success: true, message: '用户信息更新成功', userId: userResult.data[0]._id }
    } else {
      // 创建新用户
      const result = await db.collection('users').add({
        data: {
          ...updateData,
          createTime: new Date()
        }
      })
      return { success: true, message: '用户创建成功', userId: result._id }
    }
  } catch (error) {
    console.error('更新用户信息失败:', error)
    return { success: false, message: '更新用户信息失败', error: error.message }
  }
}
```

### 3. getUserInfo 云函数
**文件路径**: `cloudfunctions/getUserInfo/package.json`
```json
{
  "name": "getUserInfo",
  "version": "1.0.0",
  "description": "获取用户信息",
  "main": "index.js",
  "dependencies": {
    "wx-server-sdk": "~2.6.3"
  }
}
```

**文件路径**: `cloudfunctions/getUserInfo/index.js`
```javascript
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
```

### 4. logout 云函数
**文件路径**: `cloudfunctions/logout/package.json`
```json
{
  "name": "logout",
  "version": "1.0.0",
  "description": "用户退出登录",
  "main": "index.js",
  "dependencies": {
    "wx-server-sdk": "~2.6.3"
  }
}
```

**文件路径**: `cloudfunctions/logout/index.js`
```javascript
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
      await db.collection('users').doc(result.data[0]._id).update({
        data: {
          isLogin: false,
          lastLoginTime: new Date()
        }
      })
    }

    return { success: true, message: '退出登录成功' }
  } catch (error) {
    console.error('退出登录失败:', error)
    return { success: false, message: '退出登录失败', error: error.message }
  }
}
```

## 第三步：部署云函数

1. 在微信开发者工具中，右键点击 `cloudfunctions` 目录，选择"新建Node.js云函数"
2. 分别创建上述4个云函数
3. 每个云函数创建后，右键点击函数文件夹，选择"上传并部署：云端安装依赖"

## 第四步：更新项目配置

在 `project.config.json` 中添加云开发配置：
```json
{
  "miniprogramRoot": "miniprogram/",
  "cloudfunctionRoot": "cloudfunctions/",
  "setting": {
    "urlCheck": false,
    "es6": true,
    "enhance": true,
    "postcss": true,
    "preloadBackgroundData": false,
    "minified": true,
    "newFeature": false,
    "coverView": true,
    "nodeModules": true,
    "autoAudits": false,
    "showShadowRootInWxmlPanel": true,
    "scopeDataCheck": false,
    "uglifyFileName": false,
    "checkInvalidKey": true,
    "checkSiteMap": true,
    "uploadWithSourceMap": true,
    "compileHotReLoad": false,
    "lazyloadPlaceholderEnable": false,
    "useMultiFrameRuntime": true,
    "useApiHook": true,
    "useApiHostProcess": true,
    "babelSetting": {
      "ignore": [],
      "disablePlugins": [],
      "outputPath": ""
    },
    "enableEngineNative": false,
    "useIsolateContext": true,
    "userConfirmedBundleSwitch": false,
    "packNpmManually": false,
    "packNpmRelationList": [],
    "minifyWXSS": true,
    "disableUseStrict": false,
    "minifyWXML": true,
    "showES6CompileOption": false,
    "useCompilerPlugins": false
  },
  "compileType": "miniprogram",
  "libVersion": "2.19.4",
  "appid": "wxd74c962b330b77f4",
  "projectname": "miniprogram-ts-quickstart",
  "debugOptions": {
    "hidedInDevtools": []
  },
  "scripts": {},
  "staticServerOptions": {
    "baseURL": "",
    "servePath": ""
  },
  "isGameTourist": false,
  "condition": {
    "search": {
      "list": []
    },
    "conversation": {
      "list": []
    },
    "game": {
      "list": []
    },
    "plugin": {
      "list": []
    },
    "gamePlugin": {
      "list": []
    },
    "miniprogram": {
      "list": []
    }
  }
}
```

## 第五步：修改前端代码

需要更新以下文件以使用新的云函数架构。

## 注意事项

1. **云开发环境配置**：确保在微信开发者工具中正确配置了云开发环境
2. **权限设置**：为数据库集合设置适当的读写权限
3. **错误处理**：在云函数中添加适当的错误处理和日志记录
4. **安全考虑**：验证用户输入，防止数据注入
5. **性能优化**：合理使用数据库索引和缓存策略

完成以上步骤后，你的小程序将具备完整的云开发登录功能。