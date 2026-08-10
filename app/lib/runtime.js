"use strict";

(function (root) {
  // Single source of truth for message type names, for the same reason
  // STORAGE_KEYS exists: every caller reads MESSAGE_TYPES.X instead of
  // typing a string, so a typo/rename fails loudly (undefined) instead
  // of silently mismatching across files.
  const MESSAGE_TYPES = Object.freeze({
    NEW_CLIP: "CLIPNOTER_NEW_CLIP",
    GET_PENDING_CLIP: "CLIPNOTER_GET_PENDING_CLIP",
    CLEAR_PENDING_CLIP: "CLIPNOTER_CLEAR_PENDING_CLIP",
    PENDING_CLIP_UPDATED: "CLIPNOTER_PENDING_CLIP_UPDATED",
    OPEN_PANEL: "CLIPNOTER_OPEN_PANEL"
  });

  function getExtensionRuntime() {
    try {
      if (
        typeof chrome !== "undefined" &&
        chrome.runtime &&
        typeof chrome.runtime.sendMessage === "function"
      ) {
        return chrome.runtime;
      }
    } catch {
      // fall through
    }

    try {
      if (
        typeof browser !== "undefined" &&
        browser.runtime &&
        typeof browser.runtime.sendMessage === "function"
      ) {
        return browser.runtime;
      }
    } catch {
      // fall through
    }

    return null;
  }

  // Chrome invalidates chrome.runtime.id when the extension reloads or
  // updates while a page/panel is still holding a reference to it.
  // Sending a message at that point throws "Extension context
  // invalidated" - check first so callers can show a clear message
  // instead of an unhandled error.
  function isExtensionContextValid() {
    try {
      return Boolean(chrome?.runtime?.id);
    } catch {
      return false;
    }
  }

  function sendRuntimeMessage(message) {
    const runtime = getExtensionRuntime();

    if (!runtime) {
      return Promise.resolve(null);
    }

    if (typeof chrome !== "undefined" && runtime === chrome.runtime) {
      if (!isExtensionContextValid()) {
        return Promise.resolve(null);
      }

      return new Promise((resolve) => {
        try {
          chrome.runtime.sendMessage(message, (response) => {
            try {
              void chrome.runtime.lastError;
            } catch {}
            resolve(response ?? null);
          });
        } catch {
          resolve(null);
        }
      });
    }

    try {
      const result = runtime.sendMessage(message);
      if (result && typeof result.then === "function") {
        return result.then((response) => response ?? null).catch(() => null);
      }
      return Promise.resolve(null);
    } catch {
      return Promise.resolve(null);
    }
  }

  root.ClipNoterRuntime = Object.freeze({
    MESSAGE_TYPES,
    getExtensionRuntime,
    isExtensionContextValid,
    sendRuntimeMessage
  });
})(self);
