/**
 * 构建扩展入口脚本
 * 配置 Android 平台的构建钩子和构建面板选项
 */
export const configs = {
    'android': {
        hooks: './hooks',
        options: {
            injectFirebase: {
                label: 'i18n:firebase-sdk.builder.inject',
                description: 'i18n:firebase-sdk.builder.injectDesc',
                default: true,
                render: {
                    ui: 'ui-checkbox',
                },
            },
        },
    },
};
