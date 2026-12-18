// Type-only: declares the $localize global for the spec program.
import type {} from "@angular/localize/init";
import { beforeEach, describe, it, expect, vi } from "vitest";
import { ComponentFixture, TestBed } from "@angular/core/testing";
import { provideRouter } from "@angular/router";
import { AuthTokensComponent } from "./auth-tokens.component";
import { client } from "src/app/shared/api/api";

function stubGet(status: number, body: unknown) {
  const ok = status < 300;
  return vi.spyOn(client, "GET").mockResolvedValue({
    data: ok ? body : undefined,
    error: ok ? undefined : body,
    response: new Response(null, { status }),
  } as unknown as Awaited<ReturnType<typeof client.GET>>);
}

describe("AuthTokensComponent load states", () => {
  let fixture: ComponentFixture<AuthTokensComponent>;

  async function create() {
    await TestBed.configureTestingModule({
      imports: [AuthTokensComponent],
      providers: [provideRouter([])],
    }).compileComponents();
    fixture = TestBed.createComponent(AuthTokensComponent);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  }

  beforeEach(() => vi.restoreAllMocks());

  it("shows an error with retry, not 'No tokens', when the load fails", async () => {
    stubGet(500, { detail: "boom" });
    await create();
    const text = fixture.nativeElement.textContent;
    expect(text).toContain("Tokens could not be loaded");
    expect(text).not.toContain("No tokens");
  });

  it("shows the empty state only after a successful empty load", async () => {
    stubGet(200, []);
    await create();
    expect(fixture.nativeElement.textContent).toContain("No tokens");
  });
});
