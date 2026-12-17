// No banners, toasts, scrollbars or blinking caret in a still.
const CLEAN = `gt-terms-update-banner, mat-snack-bar-container { display: none !important; }
  * { scrollbar-width: none !important; caret-color: transparent !important; }`;

export async function settle(page) {
  await page.addStyleTag({ content: CLEAN });
  await page.waitForLoadState("networkidle");
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(900); // let enter animations finish
}
