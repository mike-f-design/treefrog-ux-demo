document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("commentform");
  if (!form) return;

  const storageKey = "treefrog-comment-details";
  const remember = form.elements["wp-comment-cookies-consent"];
  const fields = ["author", "email", "url"];
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    if (saved && remember) {
      for (const field of fields) {
        if (form.elements[field] && !form.elements[field].value) {
          form.elements[field].value = saved[field] || "";
        }
      }
      remember.checked = true;
    }
  } catch {
    // A visitor can still comment with browser storage disabled.
  }

  form.addEventListener("submit", () => {
    try {
      if (remember?.checked) {
        const details = Object.fromEntries(fields.map((field) => [field, form.elements[field]?.value || ""]));
        localStorage.setItem(storageKey, JSON.stringify(details));
      } else {
        localStorage.removeItem(storageKey);
      }
    } catch {
      // A visitor can still comment with browser storage disabled.
    }
  });

  const messages = {
    received: "Your comment is awaiting moderation.",
    invalid: "Please check your comment and try again.",
    unavailable: "Your comment could not be sent. Please try again."
  };
  const status = new URLSearchParams(location.search).get("comment");
  if (Object.hasOwn(messages, status)) {
    const notice = document.createElement("p");
    notice.className = "comment-awaiting-moderation";
    notice.setAttribute("role", "status");
    notice.textContent = messages[status];
    form.before(notice);
  }
});
