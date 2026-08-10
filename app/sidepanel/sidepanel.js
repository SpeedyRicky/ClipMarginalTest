// Entry point: wires up navigation and boots the panel. Auth,
// compose, and feed logic live in their own modules; this file only
// owns tab switching and the boot sequence.

import { currentUser, webappUrl, setPendingClip } from "./state.js";
import { showView, setActiveTab } from "./ui.js";
import { refreshSession, initAuth } from "./auth.js";
import { renderCompose, loadPendingClip, initCompose } from "./compose.js";
import { loadFeed, loadMe, initFeed } from "./feed.js";

const { MESSAGE_TYPES, getExtensionRuntime } = window.ClipNoterRuntime;

const openMainAppLink = document.getElementById("open-main-app");
if (openMainAppLink) {
  if (webappUrl) {
    openMainAppLink.href = webappUrl;
    openMainAppLink.classList.remove("hidden");
  } else {
    openMainAppLink.classList.add("hidden");
  }
}

function goTo(name) {
  setActiveTab(name);
  if (name === "compose") {
    renderCompose();
  } else if (name === "feed") {
    showView("feed");
    loadFeed();
  } else if (name === "me") {
    if (!currentUser) {
      showView("auth");
    } else {
      showView("me");
      loadMe();
    }
  }
}

document.querySelectorAll(".tab-btn").forEach((btn) => {
  btn.addEventListener("click", () => goTo(btn.dataset.tab));
});

initAuth(goTo);
initCompose();
initFeed();

// ---------- React to new clips captured while panel is open ----------
const panelRuntime = getExtensionRuntime();
if (panelRuntime && panelRuntime.onMessage && typeof panelRuntime.onMessage.addListener === "function") {
  panelRuntime.onMessage.addListener((message) => {
    if (message.type === MESSAGE_TYPES.PENDING_CLIP_UPDATED) {
      setPendingClip(message.payload);
      goTo("compose");
    }
  });
}

// ---------- Boot ----------
(async function init() {
  await refreshSession();
  const initialPending = await loadPendingClip();
  if (initialPending) {
    setPendingClip(initialPending);
    goTo("compose");
  } else {
    goTo("feed"); // feed is publicly viewable even signed out
  }
})();
