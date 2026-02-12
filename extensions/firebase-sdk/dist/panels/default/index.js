"use strict";
/**
 * Firebase SDK 配置面板
 * 运行在编辑器渲染进程中
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.close = exports.ready = exports.methods = exports.$ = exports.template = void 0;
const panelHTML = `
<div style="padding: 12px; font-family: sans-serif;">
    <h2>Firebase SDK 配置</h2>
    <p style="color: #aaa; margin-bottom: 16px;">Firebase SDK 快速接入（Analytics / Crashlytics）</p>

    <section style="margin-bottom: 16px;">
        <h3>1. 导入 google-services.json</h3>
        <p style="color: #ccc; margin-bottom: 8px;">从 Firebase 控制台下载 google-services.json，粘贴内容到下方：</p>
        <textarea id="config-input" rows="6" style="width: 100%; background: #1e1e1e; color: #ddd; border: 1px solid #555; border-radius: 4px; padding: 8px; font-family: monospace; font-size: 12px;" placeholder='粘贴 google-services.json 内容...'></textarea>
        <ui-button id="btn-save-config" type="primary" style="margin-top: 8px;">保存配置</ui-button>
        <p id="config-status" style="margin-top: 4px; display: none;"></p>
    </section>

    <section style="margin-bottom: 16px;">
        <h3>2. 复制脚本到项目</h3>
        <p style="color: #ccc; margin-bottom: 8px;">将 FirebaseManager.ts 复制到 assets/Script/ 目录</p>
        <ui-button id="btn-copy-ts" type="primary">复制 FirebaseManager.ts 到项目</ui-button>
        <p id="copy-status" style="margin-top: 4px; display: none;"></p>
    </section>

    <section style="margin-bottom: 16px;">
        <h3>3. 构建 Android</h3>
        <p style="color: #ccc;">构建时插件会自动注入以下内容：</p>
        <ul style="color: #ccc; margin-top: 8px;">
            <li>google-services.json → app/</li>
            <li>FirebaseBridge.java → app/src/</li>
            <li>Firebase BOM + Analytics + Crashlytics 依赖</li>
            <li>google-services & crashlytics Gradle 插件</li>
            <li>AppActivity 初始化代码</li>
        </ul>
    </section>

    <section>
        <h3>Gradle 依赖（自动注入）</h3>
        <pre style="background: #1e1e1e; padding: 8px; border-radius: 4px; overflow-x: auto; font-size: 12px;"><code>// 项目级 build.gradle
classpath 'com.google.gms:google-services:4.4.2'
classpath 'com.google.firebase:firebase-crashlytics-gradle:3.0.2'

// app/build.gradle
implementation platform('com.google.firebase:firebase-bom:33.7.0')
implementation 'com.google.firebase:firebase-analytics'
implementation 'com.google.firebase:firebase-crashlytics'</code></pre>
    </section>
</div>
`;
let panelRef = null;
exports.template = panelHTML;
exports.$ = {
    btnSaveConfig: '#btn-save-config',
    configInput: '#config-input',
    configStatus: '#config-status',
    btnCopyTs: '#btn-copy-ts',
    copyStatus: '#copy-status',
};
exports.methods = {};
function ready() {
    panelRef = this;
    this.$.btnSaveConfig.addEventListener('confirm', async () => {
        const input = panelRef.$.configInput;
        const configJson = input.value.trim();
        if (!configJson)
            return;
        try {
            JSON.parse(configJson); // 验证 JSON 格式
        }
        catch (_a) {
            showStatus(panelRef.$.configStatus, false, '✗ JSON 格式无效');
            return;
        }
        try {
            const result = await Editor.Message.request('firebase-sdk', 'save-config', configJson);
            showStatus(panelRef.$.configStatus, result, result ? '✓ 配置已保存！' : '✗ 保存失败');
        }
        catch (e) {
            console.error('保存配置失败:', e);
        }
    });
    this.$.btnCopyTs.addEventListener('confirm', async () => {
        try {
            const result = await Editor.Message.request('firebase-sdk', 'copy-ts-to-project');
            showStatus(panelRef.$.copyStatus, result, result ? '✓ 复制成功！' : '✗ 复制失败，请查看控制台');
        }
        catch (e) {
            console.error('复制失败:', e);
        }
    });
}
exports.ready = ready;
function showStatus(el, success, text) {
    el.style.display = 'block';
    el.style.color = success ? '#0f0' : '#f00';
    el.innerText = text;
}
function close() {
    panelRef = null;
}
exports.close = close;
