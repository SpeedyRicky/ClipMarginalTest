// Compose flow: pick up a captured clip, let the user add a take,
// publish it, or discard it.

import { supabaseClient, currentUser, pendingClip, setPendingClip, $, slugify } from "./state.js";
import { showView, showToast } from "./ui.js";

const { MESSAGE_TYPES, sendRuntimeMessage } = window.ClipNoterRuntime;
const { STORAGE_KEYS, storageGet } = window.ClipNoterStorage;
const { validateClip } = window.ClipNoterClipModel;
const { safeRequest, getUserMessage } = window.ClipNoterErrors;

export async function loadPendingClip() {
  const res = await sendRuntimeMessage({ type: MESSAGE_TYPES.GET_PENDING_CLIP });
  if (res?.payload) {
    return res.payload;
  }
  const savedClip = await storageGet(STORAGE_KEYS.PENDING_CLIP);
  return savedClip || null;
}

export async function renderCompose() {
  if (!currentUser) {
    showView("auth");
    return;
  }
  setPendingClip(await loadPendingClip());
  showView("compose");
  $("compose-error").classList.add("hidden");
  $("compose-success").classList.add("hidden");

  if (!pendingClip) {
    $("compose-empty").classList.remove("hidden");
    $("compose-form").classList.add("hidden");
    return;
  }
  $("compose-empty").classList.add("hidden");
  $("compose-form").classList.remove("hidden");
  $("compose-quote").textContent = pendingClip.quotedText;
  $("compose-source-domain").textContent = pendingClip.sourceDomain;
  $("compose-source-link").href = pendingClip.sourceUrl;
  $("compose-commentary").value = "";
  updateCommentCount();
}

// The "0 / 5000" label next to the textarea existed in the HTML but
// nothing ever updated it - it just always said "0 / 5000" regardless
// of what was typed.
function updateCommentCount() {
  const textarea = $("compose-commentary");
  const counter = $("comment-count");
  if (!textarea || !counter) return;
  const max = Number(textarea.getAttribute("maxlength")) || 5000;
  counter.textContent = `${textarea.value.length} / ${max}`;
}

export function initCompose() {
  $("compose-commentary").addEventListener("input", updateCommentCount);

  // "How it works" existed as a button with no click handler at all -
  // reusing the exact instructional copy already shown in this same
  // empty state, rather than inventing new product copy for it.
  $("compose-help")?.addEventListener("click", () => {
    showToast("Highlight text on any webpage, then click “Clip this” to bring it here.");
  });

  $("btn-discard").addEventListener("click", () => {
    void sendRuntimeMessage({ type: MESSAGE_TYPES.CLEAR_PENDING_CLIP });
    setPendingClip(null);
    renderCompose();
  });

  const publishButton = $("btn-publish");
  let publishing = false;

  publishButton.addEventListener("click", async () => {
    if (publishing || !pendingClip || !currentUser) return;
    const commentary = $("compose-commentary").value.trim();
    $("compose-error").classList.add("hidden");

    if (!validateClip(pendingClip)) {
      $("compose-error").textContent = "This clip is missing its quote or source - discard it and try again.";
      $("compose-error").classList.remove("hidden");
      return;
    }

    publishing = true;
    publishButton.disabled = true;
    publishButton.textContent = "Publishing…";

    try {
      await safeRequest(async () => {
        const { error } = await supabaseClient.from("clips").insert({
          slug: slugify(),
          user_id: currentUser.id,
          source_url: pendingClip.sourceUrl,
          source_title: pendingClip.sourceTitle,
          source_domain: pendingClip.sourceDomain,
          quoted_text: pendingClip.quotedText,
          commentary
        });
        if (error) throw error;
      }, "Couldn't publish your clip. Please try again.");

      void sendRuntimeMessage({ type: MESSAGE_TYPES.CLEAR_PENDING_CLIP });
      setPendingClip(null);
      $("compose-success").textContent = "Published! Check the Feed tab.";
      $("compose-success").classList.remove("hidden");
      $("compose-form").classList.add("hidden");
      setTimeout(() => renderCompose(), 1200);
    } catch (e) {
      $("compose-error").textContent = getUserMessage(e, "Couldn't publish your clip. Please try again.");
      $("compose-error").classList.remove("hidden");
    } finally {
      publishing = false;
      publishButton.disabled = false;
      publishButton.textContent = "Publish clip";
    }
  });
}
