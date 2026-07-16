/**
 * JSON Web Viewer - Background Service Worker
 * Handles icon badge updates, context menus, and tab communication.
 */

'use strict';

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  const tabId = sender.tab?.id;
  if (message.type === 'JSON_DETECTED' && tabId) {
    chrome.action.setBadgeText({ tabId, text: 'JSON' });
    chrome.action.setBadgeBackgroundColor({ tabId, color: '#4f9eff' });
    chrome.action.setBadgeTextColor({ tabId, color: '#ffffff' });
    sendResponse({ ok: true });
  }
  return true;
});

chrome.tabs.onUpdated.addListener((tabId, changeInfo) => {
  if (changeInfo.status === 'loading') {
    chrome.action.setBadgeText({ tabId, text: '' });
  }
});
