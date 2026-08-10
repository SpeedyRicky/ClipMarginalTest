"use strict";

importScripts(
  "../lib/validation.js",
  "../lib/clip-model.js",
  "../lib/storage.js",
  "../lib/runtime.js",
  "message-router.js"
);

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  return self.ClipNoterMessageRouter.routeMessage(message, sender, sendResponse);
});

chrome.action.onClicked.addListener((tab) => {
  const windowId = tab?.windowId;

  if (typeof windowId !== "number") {
    return;
  }

  chrome.sidePanel
    .open({ windowId })
    .catch(() => {});
});

chrome.runtime.onInstalled.addListener(() => {
  chrome.sidePanel
    .setPanelBehavior({ openPanelOnActionClick: true })
    .catch(() => {});
});
