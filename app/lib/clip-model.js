"use strict";

(function (root) {
  const validation = root.ClipNoterValidation;

  // Only text clips exist today - video/audio capture isn't built yet.
  // Add createMediaClip()/type-specific rules here when that lands,
  // rather than speculatively now.
  function createTextClip(data) {
    return {
      type: "text",
      sourceUrl: data.sourceUrl,
      sourceTitle: data.sourceTitle || "",
      sourceDomain: data.sourceDomain || "",
      quotedText: data.quotedText || ""
    };
  }

  function validateClip(clip) {
    if (!clip || typeof clip !== "object") {
      return false;
    }

    if (!validation.isNonEmptyString(clip.quotedText)) {
      return false;
    }

    if (!validation.isValidHttpUrl(clip.sourceUrl)) {
      return false;
    }

    return true;
  }

  root.ClipNoterClipModel = Object.freeze({
    createTextClip,
    validateClip
  });
})(self);
