"use strict";

// Dispatch table for background.js's runtime messages. Extracted from
// service-worker.js so message handling is testable and readable on
// its own, separate from service-worker.js's lifecycle wiring
// (action.onClicked, onInstalled).

(function (root) {
  const { STORAGE_KEYS, storageGet, storageSet, storageRemove } = root.ClipNoterStorage;
  const { MESSAGE_TYPES, sendRuntimeMessage } = root.ClipNoterRuntime;
  const { validateClip } = root.ClipNoterClipModel;

  function handleNewClip(message, sender, sendResponse) {
    const payload = message.payload;

    if (!validateClip(payload)) {
      sendResponse({ ok: false, error: "Invalid clip." });
      return false;
    }

    void storageSet({
      [STORAGE_KEYS.PENDING_CLIP]: payload
    }).then(() => {
      void sendRuntimeMessage({
        type: MESSAGE_TYPES.PENDING_CLIP_UPDATED,
        payload
      });
    });

    sendResponse({ ok: true });
    return false;
  }

  function handleGetPendingClip(message, sender, sendResponse) {
    storageGet(STORAGE_KEYS.PENDING_CLIP).then((payload) => {
      sendResponse({ ok: true, payload });
    });
    return true;
  }

  function handleClearPendingClip(message, sender, sendResponse) {
    storageRemove(STORAGE_KEYS.PENDING_CLIP).then(() => {
      sendResponse({ ok: true });
    });
    return true;
  }

  function handleOpenPanel(message, sender, sendResponse) {
    const windowId = sender?.tab?.windowId;

    if (typeof windowId !== "number") {
      sendResponse({ ok: false, error: "No browser window found." });
      return false;
    }

    chrome.sidePanel
      .open({ windowId })
      .then(() => sendResponse({ ok: true }))
      .catch(() => sendResponse({ ok: false, error: "Unable to open the side panel." }));

    return true;
  }

  const ROUTES = {
    [MESSAGE_TYPES.NEW_CLIP]: handleNewClip,
    [MESSAGE_TYPES.GET_PENDING_CLIP]: handleGetPendingClip,
    [MESSAGE_TYPES.CLEAR_PENDING_CLIP]: handleClearPendingClip,
    [MESSAGE_TYPES.OPEN_PANEL]: handleOpenPanel
  };

  function routeMessage(message, sender, sendResponse) {
    if (!message || typeof message.type !== "string") {
      return false;
    }

    const handler = ROUTES[message.type];

    if (!handler) {
      return false;
    }

    return handler(message, sender, sendResponse);
  }

  root.ClipNoterMessageRouter = Object.freeze({
    routeMessage
  });
})(self);
