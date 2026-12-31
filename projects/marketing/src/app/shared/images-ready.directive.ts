import { Directive, ElementRef, afterNextRender, inject } from "@angular/core";

/** Adds `is-loading` until its images decode; never set without JS or when cached. */
@Directive({
  selector: "[mktImagesReady]",
})
export class ImagesReadyDirective {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  constructor() {
    afterNextRender(() => {
      const node = this.host.nativeElement;
      const pending = [...node.querySelectorAll("img")].filter(
        (img) => !img.complete,
      );
      if (!pending.length) {
        return;
      }
      node.classList.add("is-loading");
      // Wait for lazy stills to load, then decode; a failed image still releases the hold.
      Promise.allSettled(pending.map(loaded)).then(() =>
        node.classList.remove("is-loading"),
      );
    });
  }
}

function loaded(img: HTMLImageElement): Promise<void> {
  const ready = img.complete
    ? Promise.resolve()
    : new Promise<void>((resolve) => {
        img.addEventListener("load", () => resolve(), { once: true });
        img.addEventListener("error", () => resolve(), { once: true });
      });
  return ready.then(() => img.decode());
}
