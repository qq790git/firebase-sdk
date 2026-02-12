"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || function (mod) {
    if (mod && mod.__esModule) return mod;
    var result = {};
    if (mod != null) for (var k in mod) if (k !== "default" && Object.prototype.hasOwnProperty.call(mod, k)) __createBinding(result, mod, k);
    __setModuleDefault(result, mod);
    return result;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.onAfterBuild = exports.throwError = void 0;
/**
 * Android 构建钩子
 * 构建完成后自动：
 * 1. 复制 google-services.json 到 Android 工程
 * 2. 复制 FirebaseBridge.java 到 Android 工程
 * 3. 注入 Firebase 依赖到 build.gradle
 * 4. 注入 google-services 插件到 build.gradle
 * 5. 注入初始化代码到 AppActivity.java
 */
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
const PACKAGE_NAME = 'firebase-sdk';
// Firebase BOM 版本，统一管理所有 Firebase SDK 版本
const FIREBASE_BOM = "    implementation platform('com.google.firebase:firebase-bom:33.7.0')";
const FIREBASE_ANALYTICS = "    implementation 'com.google.firebase:firebase-analytics'";
const FIREBASE_CRASHLYTICS = "    implementation 'com.google.firebase:firebase-crashlytics'";
const GOOGLE_SERVICES_CLASSPATH = "        classpath 'com.google.gms:google-services:4.4.2'";
const CRASHLYTICS_CLASSPATH = "        classpath 'com.google.firebase:firebase-crashlytics-gradle:3.0.2'";
const APPLY_GOOGLE_SERVICES = "apply plugin: 'com.google.gms.google-services'";
const APPLY_CRASHLYTICS = "apply plugin: 'com.google.firebase.crashlytics'";
const BRIDGE_IMPORT = 'import com.cocos.game.FirebaseBridge;';
const BRIDGE_INIT = '        FirebaseBridge.init(this);';
exports.throwError = true;
const onAfterBuild = async function (options, result) {
    var _a;
    const pkgOptions = (_a = options.packages) === null || _a === void 0 ? void 0 : _a[PACKAGE_NAME];
    if (pkgOptions && pkgOptions.injectFirebase === false) {
        console.log(`[${PACKAGE_NAME}] 用户未勾选注入选项，跳过`);
        return;
    }
    const buildPath = result.dest;
    if (!buildPath) {
        console.warn(`[${PACKAGE_NAME}] 无法获取构建输出路径`);
        return;
    }
    const projDir = path.join(buildPath, 'proj');
    if (!fs.existsSync(projDir)) {
        console.warn(`[${PACKAGE_NAME}] Android 工程目录不存在: ${projDir}`);
        return;
    }
    console.log(`[${PACKAGE_NAME}] 开始注入 Firebase SDK...`);
    copyGoogleServicesJson(projDir);
    copyJavaFile(projDir);
    injectProjectGradle(projDir);
    injectAppGradle(projDir);
    injectAppActivityInit(projDir);
    console.log(`[${PACKAGE_NAME}] Firebase SDK 注入完成`);
};
exports.onAfterBuild = onAfterBuild;
/** 复制 google-services.json 到 app/ 目录 */
function copyGoogleServicesJson(projDir) {
    const projectPath = path.resolve(projDir, '../../..');
    const srcFile = path.join(projectPath, 'firebase-config.json');
    const targetFile = path.join(projDir, 'app/google-services.json');
    if (!fs.existsSync(srcFile)) {
        console.warn(`[${PACKAGE_NAME}] firebase-config.json 不存在，请在插件面板中配置`);
        return;
    }
    fs.copyFileSync(srcFile, targetFile);
    console.log(`[${PACKAGE_NAME}] 已复制 google-services.json`);
}
/** 复制 FirebaseBridge.java */
function copyJavaFile(projDir) {
    const targetDir = path.join(projDir, 'app/src/com/cocos/game');
    const targetFile = path.join(targetDir, 'FirebaseBridge.java');
    if (fs.existsSync(targetFile)) {
        console.log(`[${PACKAGE_NAME}] FirebaseBridge.java 已存在，跳过`);
        return;
    }
    const extensionDir = path.resolve(__dirname, '..');
    const srcFile = path.join(extensionDir, 'android/FirebaseBridge.java');
    if (!fs.existsSync(srcFile)) {
        console.error(`[${PACKAGE_NAME}] 源文件不存在: ${srcFile}`);
        return;
    }
    fs.mkdirSync(targetDir, { recursive: true });
    let content = fs.readFileSync(srcFile, 'utf-8');
    const packageName = detectPackageName(projDir);
    if (packageName && packageName !== 'com.cocos.game') {
        content = content.replace('package com.cocos.game;', `package ${packageName};`);
    }
    fs.writeFileSync(targetFile, content, 'utf-8');
    console.log(`[${PACKAGE_NAME}] 已复制 FirebaseBridge.java`);
}
/** 注入项目级 build.gradle (classpath) */
function injectProjectGradle(projDir) {
    const gradleFile = path.join(projDir, 'build.gradle');
    if (!fs.existsSync(gradleFile))
        return;
    let content = fs.readFileSync(gradleFile, 'utf-8');
    let modified = false;
    if (!content.includes('com.google.gms:google-services')) {
        const depRegex = /dependencies\s*\{/;
        if (depRegex.test(content)) {
            content = content.replace(depRegex, `dependencies {\n${GOOGLE_SERVICES_CLASSPATH}\n${CRASHLYTICS_CLASSPATH}`);
            modified = true;
        }
    }
    if (modified) {
        fs.writeFileSync(gradleFile, content, 'utf-8');
        console.log(`[${PACKAGE_NAME}] 已注入项目级 Gradle classpath`);
    }
}
/** 注入 app/build.gradle (依赖 + 插件) */
function injectAppGradle(projDir) {
    const gradleFile = path.join(projDir, 'app/build.gradle');
    if (!fs.existsSync(gradleFile)) {
        console.warn(`[${PACKAGE_NAME}] app/build.gradle 不存在`);
        return;
    }
    let content = fs.readFileSync(gradleFile, 'utf-8');
    let modified = false;
    // 注入 apply plugin
    if (!content.includes('com.google.gms.google-services')) {
        content = content.replace(/(apply plugin:\s*['"]com\.android\.application['"])/, `$1\n${APPLY_GOOGLE_SERVICES}\n${APPLY_CRASHLYTICS}`);
        modified = true;
    }
    // 注入 Firebase 依赖
    if (!content.includes('firebase-bom')) {
        const depRegex = /dependencies\s*\{/;
        if (depRegex.test(content)) {
            content = content.replace(depRegex, `dependencies {\n${FIREBASE_BOM}\n${FIREBASE_ANALYTICS}\n${FIREBASE_CRASHLYTICS}`);
            modified = true;
        }
    }
    if (modified) {
        fs.writeFileSync(gradleFile, content, 'utf-8');
        console.log(`[${PACKAGE_NAME}] 已注入 app/build.gradle 依赖`);
    }
}
/** 注入 AppActivity 初始化代码 */
function injectAppActivityInit(projDir) {
    const activityFile = path.join(projDir, 'app/src/com/cocos/game/AppActivity.java');
    if (!fs.existsSync(activityFile)) {
        console.warn(`[${PACKAGE_NAME}] AppActivity.java 不存在`);
        return;
    }
    let content = fs.readFileSync(activityFile, 'utf-8');
    if (content.includes('FirebaseBridge.init'))
        return;
    if (!content.includes(BRIDGE_IMPORT)) {
        content = content.replace(/^(package\s+[^;]+;)/m, `$1\n\n${BRIDGE_IMPORT}`);
    }
    const superOnCreateRegex = /(super\.onCreate\s*\([^)]*\)\s*;)/;
    if (superOnCreateRegex.test(content)) {
        content = content.replace(superOnCreateRegex, `$1\n${BRIDGE_INIT}`);
    }
    fs.writeFileSync(activityFile, content, 'utf-8');
    console.log(`[${PACKAGE_NAME}] 已注入 AppActivity 初始化代码`);
}
function detectPackageName(projDir) {
    const manifestFile = path.join(projDir, 'app/AndroidManifest.xml');
    if (!fs.existsSync(manifestFile))
        return null;
    const content = fs.readFileSync(manifestFile, 'utf-8');
    const match = content.match(/package\s*=\s*"([^"]+)"/);
    return match ? match[1] : null;
}
