/** Adds copy buttons to code blocks under `host` and marks ones that scroll sideways. Idempotent. */
export function addCodeCopyButtons(host: HTMLElement): void {
  const blocks = host.querySelectorAll<HTMLElement>(".markdown-container pre");
  blocks.forEach((pre) => {
    const frame = pre.closest<HTMLElement>(".mkt-code");
    const bar = frame?.querySelector(".mkt-code__bar") ?? pre;
    if (bar.querySelector(".doc-copy")) {
      return;
    }
    // Read the code before adding the button, so its label never leaks into the copy.
    const code = (pre.querySelector("code") ?? pre).textContent ?? "";
    const button = document.createElement("button");
    button.type = "button";
    button.className = "doc-copy";
    const icon = document.createElement("span");
    icon.className = "doc-copy__icon";
    icon.setAttribute("aria-hidden", "true");
    const label = document.createElement("span");
    label.setAttribute("aria-live", "polite");
    button.append(icon, label);
    const show = (copied: boolean) => {
      icon.textContent = copied ? "check" : "content_copy";
      label.textContent = copied ? "Copied" : "Copy";
      button.classList.toggle("is-copied", copied);
    };
    show(false);
    button.addEventListener("click", () => {
      void navigator.clipboard?.writeText(code)?.then(() => {
        show(true);
        setTimeout(() => show(false), 1500);
      });
    });
    bar.appendChild(button);
    if (frame) {
      trackOverflow(frame, pre);
    }
  });
}

function trackOverflow(frame: HTMLElement, pre: HTMLElement): void {
  const update = () => {
    const more = pre.scrollWidth - pre.clientWidth - pre.scrollLeft > 1;
    frame.classList.toggle("has-more", more);
  };
  pre.addEventListener("scroll", update, { passive: true });
  new ResizeObserver(update).observe(pre);
}
