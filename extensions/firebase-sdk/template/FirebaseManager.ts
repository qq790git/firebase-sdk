import { sys } from 'cc';

/**
 * Firebase 管理器
 * 通过 JsbBridge 与 Android 原生 FirebaseBridge.java 通信
 * 提供 Analytics 和 Crashlytics 功能封装
 */
export class FirebaseManager {
    private static _instance: FirebaseManager | null = null;

    static get instance(): FirebaseManager {
        if (!this._instance) {
            this._instance = new FirebaseManager();
        }
        return this._instance;
    }

    private get isNative(): boolean {
        return sys.isNative;
    }

    private sendToNative(method: string, data: string = ''): void {
        if (!this.isNative) {
            console.log(`[Firebase] (非原生环境) ${method}: ${data}`);
            return;
        }
        try {
            // @ts-ignore - JsbBridge 由引擎原生层提供
            native.bridge.sendToNative(method, data);
        } catch (e) {
            console.error(`[Firebase] sendToNative 失败: ${method}`, e);
        }
    }

    // ========== Analytics ==========

    /** 记录自定义事件 */
    logEvent(eventName: string, params?: Record<string, string>): void {
        let data = eventName;
        if (params) {
            const pairs = Object.entries(params).map(([k, v]) => `${k}=${v}`).join(',');
            data += `|${pairs}`;
        }
        this.sendToNative('firebase_logEvent', data);
    }

    /** 设置用户 ID */
    setUserId(userId: string): void {
        this.sendToNative('firebase_setUserId', userId);
    }

    /** 设置用户属性 */
    setUserProperty(key: string, value: string): void {
        this.sendToNative('firebase_setUserProperty', `${key}|${value}`);
    }

    // ========== Crashlytics ==========

    /** 记录 Crashlytics 日志 */
    logCrashlytics(message: string): void {
        this.sendToNative('firebase_logCrashlytics', message);
    }

    /** 设置 Crashlytics 用户 ID */
    setCrashlyticsUserId(userId: string): void {
        this.sendToNative('firebase_setCrashlyticsUserId', userId);
    }

    /** 触发测试崩溃（仅用于验证 Crashlytics 集成） */
    testCrash(): void {
        this.sendToNative('firebase_testCrash');
    }
}
