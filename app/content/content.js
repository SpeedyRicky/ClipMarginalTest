"use strict";

// Bootstrap: attaches whichever capture mode(s) apply to this page.
// Today that's only text selection; source-detector.js/video-capture.js
// slot in here once video capture exists, choosing which capture
// module(s) to attach based on the page type instead of always
// attaching text capture unconditionally.

self.ClipNoterTextCapture.attach();
