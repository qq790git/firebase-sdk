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
exports.unload = exports.load = exports.methods = void 0;
/**
 * Firebase SDK 扩展主入口
 * 运行在编辑器主进程中
 */
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
const CONFIG_FILE = 'firebase-config.json';
exports.methods = {
    openPanel() {
        Editor.Panel.open('firebase-sdk.default');
    },
    /** 复制 FirebaseManager.ts 到项目 assets/Script/ */
    'copy-ts-to-project'() {
        try {
            const projectPath = Editor.Project.path;
            const targetDir = path.join(projectPath, 'assets/Script');
            const targetFile = path.join(targetDir, 'FirebaseManager.ts');
            const extensionDir = path.resolve(__dirname, '..');
            const srcFile = path.join(extensionDir, 'template/FirebaseManager.ts');
            if (!fs.existsSync(srcFile)) {
                console.error('[firebase-sdk] 模板文件不存在:', srcFile);
                return false;
            }
            fs.mkdirSync(targetDir, { recursive: true });
            fs.copyFileSync(srcFile, targetFile);
            console.log('[firebase-sdk] 已复制 FirebaseManager.ts ->', targetFile);
            Editor.Message.send('asset-db', 'refresh-asset', 'db://assets/Script/FirebaseManager.ts');
            return true;
        }
        catch (e) {
            console.error('[firebase-sdk] 复制失败:', e);
            return false;
        }
    },
    /** 保存 google-services.json 配置 */
    'save-config'(configJson) {
        try {
            const projectPath = Editor.Project.path;
            const targetFile = path.join(projectPath, CONFIG_FILE);
            fs.writeFileSync(targetFile, configJson, 'utf-8');
            console.log('[firebase-sdk] 已保存配置 ->', targetFile);
            return true;
        }
        catch (e) {
            console.error('[firebase-sdk] 保存配置失败:', e);
            return false;
        }
    },
};
function load() {
    console.log('Firebase SDK extension loaded');
}
exports.load = load;
function unload() {
    console.log('Firebase SDK extension unloaded');
}
exports.unload = unload;
