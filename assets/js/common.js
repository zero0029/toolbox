/*
 * 共用模組 Toolbox
 * 須在 vendor.js 之後載入（依賴 Vue 與 ElementPlusIconsVue 全域）
 *
 * 用法：
 *   <script src="./assets/js/vendor.js"></script>
 *   <script src="./assets/js/common.js"></script>
 *   <script>
 *     Toolbox.mount(() => {
 *       // Vue setup 函式
 *       return { /* 綁定給模板的狀態與方法 *\/ };
 *     });
 *   </script>
 */
const Toolbox = (() => {
  const icons = ElementPlusIconsVue;

  // 工具頁標頭元件（含回首頁連結）
  // 用法：<tool-header title="工具名稱" :icon="icons.Xxx"></tool-header>
  const ToolHeader = Vue.defineComponent({
    props: {
      title: { type: String, required: true },
      icon: { type: [Object, Function], default: null }
    },
    setup(props) {
      return () => Vue.h('div', { class: 'page-header' }, [
        Vue.h('a', { class: 'back-home', href: './index.html' }, '← 回首頁'),
        Vue.h('div', { class: 'page-title' }, [
          props.icon ? Vue.h('el-icon', { size: 26, color: '#409eff' }, Vue.h(props.icon)) : null,
          Vue.h('span', null, props.title)
        ])
      ]);
    }
  });

  // 建立 Vue App：統一安裝 Element Plus、註冊共用元件後掛載到 #app
  function mount(setupFn) {
    const app = Vue.createApp({ setup: setupFn });
    app.use(ElementPlus);
    app.component('tool-header', ToolHeader);
    app.mount('#app');
    return app;
  }

  return { icons, mount };
})();

// PWA：頁面載入完成後註冊 Service Worker（失敗不影響一般使用）
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}
