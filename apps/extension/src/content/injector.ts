/**
 * Content Script Injector
 * Injects the provider script into the page context
 * Runs at document_start to ensure window.ethereum is available early
 */

(function () {
  const script = document.createElement('script');
  script.src = chrome.runtime.getURL('src/content/provider.ts');
  script.type = 'module';
  script.onload = () => {
    script.remove();
  };
  (document.head || document.documentElement).appendChild(script);
})();
