// Background service worker
chrome.runtime.onInstalled.addListener(() => {
  console.log('NicheMind installed');
});

// Handle messages from popup or content scripts
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  sendResponse({ received: true });
});
