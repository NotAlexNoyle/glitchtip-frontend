// Type-only: declares the $localize global for the spec program. The runtime
// polyfill is already loaded by the test builder.
import type {} from "@angular/localize/init";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { provideZonelessChangeDetection } from "@angular/core";
import { ComponentFixture, TestBed } from "@angular/core/testing";
import { MAT_DIALOG_DATA, MatDialogRef } from "@angular/material/dialog";
import { ErrorStateMatcher } from "@angular/material/core";
import { LessAnnoyingErrorStateMatcher } from "../less-annoying-error-state-matcher";
import {
  ConfirmDialogData,
  DestructiveConfirmDialogComponent,
} from "./destructive-confirm-dialog.component";

/**
 * The dialog only confirms once the exact target is typed, and tells the user
 * when what they typed doesn't match.
 */
describe("DestructiveConfirmDialogComponent", () => {
  const close = vi.fn();
  let fixture: ComponentFixture<DestructiveConfirmDialogComponent>;
  let el: HTMLElement;

  const data: ConfirmDialogData = {
    title: "Delete acme?",
    message: "This cannot be undone.",
    confirmText: "Delete",
    matchTarget: "acme",
  };

  async function type(value: string) {
    const input = el.querySelector<HTMLInputElement>(
      "[data-cy='dialog-match-input']",
    )!;
    input.value = value;
    input.dispatchEvent(new Event("input"));
    await fixture.whenStable();
  }

  async function confirm() {
    el.querySelector<HTMLButtonElement>("[data-cy='dialog-confirm']")!.click();
    await fixture.whenStable();
  }

  beforeEach(async () => {
    close.mockReset();
    TestBed.configureTestingModule({
      imports: [DestructiveConfirmDialogComponent],
      providers: [
        provideZonelessChangeDetection(),
        { provide: MAT_DIALOG_DATA, useValue: data },
        { provide: MatDialogRef, useValue: { close } },
        // The app-wide matcher from main.ts: errors show only after submit.
        { provide: ErrorStateMatcher, useClass: LessAnnoyingErrorStateMatcher },
      ],
    });
    fixture = TestBed.createComponent(DestructiveConfirmDialogComponent);
    el = fixture.nativeElement;
    await fixture.whenStable();
  });

  it("shows the target to type", () => {
    expect(el.textContent).toContain("Type acme to confirm.");
  });

  it("refuses a mismatch and shows why", async () => {
    await type("ACME");
    await confirm();
    expect(close).not.toHaveBeenCalled();
    expect(el.querySelector("mat-error")?.textContent).toContain(
      "Doesn't match acme",
    );
  });

  it("confirms an exact match", async () => {
    await type("acme");
    await confirm();
    expect(close).toHaveBeenCalledWith(true);
  });

  it("cancels without typing", async () => {
    el.querySelector<HTMLButtonElement>("[data-cy='dialog-cancel']")!.click();
    expect(close).toHaveBeenCalledWith(false);
  });
});
