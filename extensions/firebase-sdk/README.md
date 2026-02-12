# Firebase SDK 插件

Cocos Creator 3.8.x 扩展插件，快速接入 Firebase SDK（Analytics + Crashlytics）。

## 功能

- **编辑器面板**：配置 google-services.json，一键复制 TS 脚本到项目
- **构建自动注入**：Android 构建时自动注入 Gradle 依赖、Java 桥接文件和初始化代码
- **TypeScript 封装**：`FirebaseManager` 单例类，封装 Analytics 和 Crashlytics API

## 使用步骤

### 1. 安装插件

```bash
cd extensions/firebase-sdk
npm install
npm run build
```

在 Cocos Creator 中：扩展 → 扩展管理器 → 刷新

### 2. 配置 Firebase

1. 在 [Firebase 控制台](https://console.firebase.google.com/) 创建项目并注册 Android 应用
2. 下载 `google-services.json`
3. 打开插件面板（扩展菜单 → Firebase SDK 配置），粘贴 JSON 内容并保存

### 3. 复制脚本

在插件面板中点击「复制 FirebaseManager.ts 到项目」

### 4. 构建 Android

构建面板中勾选「注入 Firebase SDK」，构建时自动完成：

- 复制 `google-services.json` → `proj/app/`
- 复制 `FirebaseBridge.java` → `proj/app/src/com/cocos/game/`
- 注入项目级 Gradle classpath（google-services、crashlytics）
- 注入 app 级 Gradle 依赖（Firebase BOM、Analytics、Crashlytics）
- 注入 `AppActivity.java` 初始化代码

### 5. 在游戏中使用

```typescript
import { FirebaseManager } from './FirebaseManager';

// 记录事件
FirebaseManager.instance.logEvent('level_complete', { level: '5', score: '100' });

// 设置用户 ID
FirebaseManager.instance.setUserId('player_123');

// 设置用户属性
FirebaseManager.instance.setUserProperty('favorite_mode', 'puzzle');

// Crashlytics 日志
FirebaseManager.instance.logCrashlytics('User entered level 5');

// 测试崩溃（仅调试用）
FirebaseManager.instance.testCrash();
```

## 自动注入的 Gradle 依赖

```groovy
// 项目级 build.gradle
classpath 'com.google.gms:google-services:4.4.2'
classpath 'com.google.firebase:firebase-crashlytics-gradle:3.0.2'

// app/build.gradle
apply plugin: 'com.google.gms.google-services'
apply plugin: 'com.google.firebase.crashlytics'

implementation platform('com.google.firebase:firebase-bom:33.7.0')
implementation 'com.google.firebase:firebase-analytics'
implementation 'com.google.firebase:firebase-crashlytics'
```

## 文件结构

```
extensions/firebase-sdk/
├── package.json              # 插件描述
├── tsconfig.json             # TS 编译配置
├── android/
│   └── FirebaseBridge.java   # Android 原生桥接
├── template/
│   └── FirebaseManager.ts    # TS 运行时封装模板
├── i18n/
│   ├── zh-CN.json
│   └── en.json
└── src/
    ├── main.ts               # 插件主入口
    ├── builder.ts            # 构建面板选项
    ├── hooks.ts              # 构建钩子（注入逻辑）
    ├── panels/default/
    │   └── index.ts          # 配置面板 UI
    └── types/
        └── editor.d.ts       # 编辑器类型声明
```
