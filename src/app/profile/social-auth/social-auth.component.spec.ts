// Type-only: declares the $localize global for the spec program.
import type {} from "@angular/localize/init";
import { expect, it, vi } from "vitest";
import { importProvidersFrom } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import { MatSnackBar } from "@angular/material/snack-bar";
import { provideRouter, Router } from "@angular/router";
import { RouterTestingHarness } from "@angular/router/testing";
import { MicroSentryModule } from "@micro-sentry/angular";
import { UserService } from "src/app/api/user/user.service";
import { SocialAuthComponent } from "./social-auth.component";

it("shows a failed connection once and clears it from the URL", async () => {
  TestBed.configureTestingModule({
    providers: [
      importProvidersFrom(MicroSentryModule.forRoot({})),
      provideRouter([{ path: "profile", component: SocialAuthComponent }]),
    ],
  });
  vi.spyOn(TestBed.inject(UserService), "getUserDetails").mockReturnValue(
    undefined as never,
  );
  const open = vi.spyOn(TestBed.inject(MatSnackBar), "open");
  const harness = await RouterTestingHarness.create();
  await harness.navigateByUrl(
    "/profile?tab=a&error=connected_other&error_process=connect",
  );
  await harness.fixture.whenStable();

  expect(open).toHaveBeenCalledExactlyOnceWith(
    expect.stringContaining("already connected to a different user"),
    "Dismiss",
    { duration: 0 },
  );
  expect(TestBed.inject(Router).url).toBe("/profile?tab=a");
});
