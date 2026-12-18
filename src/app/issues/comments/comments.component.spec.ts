// Type-only: declares the $localize global for the spec program.
import type {} from "@angular/localize/init";
import { beforeEach, describe, it, expect, vi } from "vitest";
import { ComponentFixture, TestBed } from "@angular/core/testing";
import { provideRouter } from "@angular/router";
import { CommentsComponent } from "./comments.component";
import { client } from "src/app/shared/api/api";

function stubGet(status: number, body: unknown) {
  const ok = status < 300;
  return vi.spyOn(client, "GET").mockResolvedValue({
    data: ok ? body : undefined,
    error: ok ? undefined : body,
    response: new Response(null, { status }),
  } as unknown as Awaited<ReturnType<typeof client.GET>>);
}

describe("CommentsComponent load states", () => {
  let fixture: ComponentFixture<CommentsComponent>;

  async function create() {
    await TestBed.configureTestingModule({
      imports: [CommentsComponent],
      providers: [provideRouter([])],
    }).compileComponents();
    fixture = TestBed.createComponent(CommentsComponent);
    fixture.componentRef.setInput("issue-id", "1");
    fixture.componentRef.setInput("org-slug", "acme");
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  }

  beforeEach(() => vi.restoreAllMocks());

  it("shows an error with retry, not 'No comments', when the load fails", async () => {
    stubGet(500, { detail: "boom" });
    await create();
    const text = fixture.nativeElement.textContent;
    expect(text).toContain("Comments could not be loaded");
    expect(text).not.toContain("No comments");
  });

  it("shows the empty state after a successful empty load", async () => {
    stubGet(200, []);
    await create();
    expect(fixture.nativeElement.textContent).toContain("No comments");
  });
});
