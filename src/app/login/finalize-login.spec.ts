import { describe, expect, it, vi } from "vitest";
import { signal } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import { ActivatedRoute, Router, convertToParamMap } from "@angular/router";
import { AuthService } from "../auth.service";
import { FinalizeLogin } from "./finalize-login";
import { LoginService } from "./login.service";

describe("FinalizeLogin", () => {
  const finalize = (query: Record<string, string>, requiresMfa = false) => {
    const navigate = vi.fn();
    const queryParamMap = convertToParamMap(query);
    TestBed.configureTestingModule({
      providers: [
        {
          provide: AuthService,
          useValue: {
            initialized: signal(true),
            isAuthenticated: signal(false),
          },
        },
        {
          provide: LoginService,
          useValue: { requiresMfa: signal(requiresMfa) },
        },
        { provide: Router, useValue: { navigate } },
        { provide: ActivatedRoute, useValue: { snapshot: { queryParamMap } } },
      ],
    });
    TestBed.createComponent(FinalizeLogin).detectChanges();
    return navigate;
  };

  it("takes a refused login back to its login page with the error", () => {
    const query = { org: "acme", next: "/issues", error: "permission_denied" };
    expect(finalize(query)).toHaveBeenCalledWith(["/login", "acme"], {
      queryParams: { next: "/issues", socialLoginError: "permission_denied" },
      replaceUrl: true,
    });
  });

  it.each([
    [false, "signup_incomplete"],
    [true, null],
  ])("second factor pending: %s, error: %s", (requiresMfa, error) => {
    expect(finalize({}, requiresMfa)).toHaveBeenCalledWith(["/login"], {
      queryParams: { next: null, socialLoginError: error },
      replaceUrl: true,
    });
  });
});
