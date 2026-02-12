/**
 * Firebase SDK 扩展主入口
 * 运行在编辑器主进程中
 */
import * as fs from 'fs';
import * as path from 'path';

const CONFIG_FILE = 'firebase-config.json';

export const methods = {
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
        } catch (e) {
            console.error('[firebase-sdk] 复制失败:', e);
            return false;
        }
    },

    /** 保存 google-services.json 配置 */
    'save-config'(configJson: string) {
        try {
            const projectPath = Editor.Project.path;
            const targetFile = path.join(projectPath, CONFIG_FILE);
            fs.writeFileSync(targetFile, configJson, 'utf-8');
            console.log('[firebase-sdk] 已保存配置 ->', targetFile);
            return true;
        } catch (e) {
            console.error('[firebase-sdk] 保存配置失败:', e);
            return false;
        }
    },
};

export function load() {
    console.log('Firebase SDK extension loaded');
}

export function unload() {
    console.log('Firebase SDK extension unloaded');
}
