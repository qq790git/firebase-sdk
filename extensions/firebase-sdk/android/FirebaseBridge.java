package com.cocos.game;

import android.app.Activity;
import android.os.Bundle;
import android.util.Log;

import com.google.firebase.FirebaseApp;
import com.google.firebase.analytics.FirebaseAnalytics;
import com.google.firebase.crashlytics.FirebaseCrashlytics;

import com.cocos.lib.JsbBridge;

/**
 * Firebase 桥接类
 * 提供 Analytics 和 Crashlytics 功能，通过 JsbBridge 与 TypeScript 通信
 */
public class FirebaseBridge {
    private static final String TAG = "FirebaseBridge";
    private static FirebaseAnalytics analytics;
    private static FirebaseCrashlytics crashlytics;

    public static void init(Activity activity) {
        FirebaseApp.initializeApp(activity);
        analytics = FirebaseAnalytics.getInstance(activity);
        crashlytics = FirebaseCrashlytics.getInstance();

        Log.i(TAG, "Firebase initialized");

        // 注册 TS -> Java 回调
        JsbBridge.setCallback(new JsbBridge.ICallback() {
            @Override
            public void onScript(String arg0, String arg1) {
                handleMessage(arg0, arg1);
            }
        });
    }

    private static void handleMessage(String method, String data) {
        switch (method) {
            case "firebase_logEvent":
                logEvent(data);
                break;
            case "firebase_setUserId":
                setUserId(data);
                break;
            case "firebase_setUserProperty":
                setUserProperty(data);
                break;
            case "firebase_logCrashlytics":
                logCrashlyticsMessage(data);
                break;
            case "firebase_setCrashlyticsUserId":
                setCrashlyticsUserId(data);
                break;
            case "firebase_testCrash":
                throw new RuntimeException("Firebase Crashlytics Test Crash");
            default:
                Log.w(TAG, "Unknown method: " + method);
        }
    }

    /** 记录 Analytics 事件，data 格式: eventName|key1=val1,key2=val2 */
    private static void logEvent(String data) {
        if (analytics == null || data == null) return;

        String[] parts = data.split("\\|", 2);
        String eventName = parts[0];
        Bundle params = null;

        if (parts.length > 1 && !parts[1].isEmpty()) {
            params = new Bundle();
            for (String pair : parts[1].split(",")) {
                String[] kv = pair.split("=", 2);
                if (kv.length == 2) {
                    params.putString(kv[0], kv[1]);
                }
            }
        }

        analytics.logEvent(eventName, params);
        Log.d(TAG, "logEvent: " + eventName);
    }

    private static void setUserId(String userId) {
        if (analytics != null) {
            analytics.setUserId(userId);
        }
    }

    /** data 格式: key|value */
    private static void setUserProperty(String data) {
        if (analytics == null || data == null) return;
        String[] parts = data.split("\\|", 2);
        if (parts.length == 2) {
            analytics.setUserProperty(parts[0], parts[1]);
        }
    }

    private static void logCrashlyticsMessage(String message) {
        if (crashlytics != null) {
            crashlytics.log(message);
        }
    }

    private static void setCrashlyticsUserId(String userId) {
        if (crashlytics != null) {
            crashlytics.setUserId(userId);
        }
    }
}
