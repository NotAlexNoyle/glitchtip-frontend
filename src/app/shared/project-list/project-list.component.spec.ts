import type {} from "@angular/localize/init";
import { describe, expect, it } from "vitest";
import { signal } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import { provideRouter } from "@angular/router";
import { OrganizationsService } from "src/app/api/organizations.service";
import { ProjectsService } from "src/app/projects/projects.service";
import {
  HOME_PROJECT_LIMIT,
  homeProjects,
  ProjectListComponent,
} from "./project-list.component";

describe("homeProjects", () => {
  const project = (name: string, isMember: boolean) => ({ name, isMember });

  it("keeps every project when there are few", () => {
    const projects = [project("a", true), project("b", false)];
    expect(homeProjects(projects)).toEqual(projects);
  });

  it("lists member projects first, keeping each group's order", () => {
    const names = homeProjects([
      project("a", false),
      project("b", true),
      project("c", false),
      project("d", true),
    ]).map((p) => p.name);
    expect(names).toEqual(["b", "d", "a", "c"]);
  });

  it(`stops at ${HOME_PROJECT_LIMIT}`, () => {
    const projects = Array.from({ length: 25 }, (_, i) =>
      project(`p${i}`, i % 2 === 0),
    );
    const shown = homeProjects(projects);
    expect(shown.length).toBe(HOME_PROJECT_LIMIT);
    expect(shown.every((p) => p.isMember)).toBe(true);
  });
});

describe("ProjectListComponent footer", () => {
  const org = { id: "1", slug: "acme", name: "Acme" };

  function render(
    count: number,
    activeOrgOnly = false,
    {
      canWrite = true,
      selected = "acme" as string | null,
      detailLoaded = true,
      loaded = true,
      failed = false,
    } = {},
  ) {
    const project = (i: number, orgId: number) => ({
      id: `${orgId}-${i}`,
      name: `p${i}`,
      slug: `p${i}`,
      isMember: true,
      firstEvent: null,
      organization: { id: orgId },
    });
    const projects = [
      ...Array.from({ length: count }, (_, i) => project(i, 1)),
      ...Array.from({ length: 3 }, (_, i) => project(i, 2)),
    ];
    TestBed.configureTestingModule({
      imports: [ProjectListComponent],
      providers: [
        provideRouter([]),
        {
          provide: OrganizationsService,
          useValue: {
            organizations: signal([org]),
            activeOrganizationSlug: signal("acme"),
            activeOrganization: signal(detailLoaded ? org : undefined),
            initialLoad: signal(true),
            canWriteProject: signal(canWrite),
            selectedOrganizationSlug: signal(selected),
            orgPath: (slug: string) => ({ organization_id_or_slug: slug }),
          },
        },
        {
          provide: ProjectsService,
          useValue: {
            projects: signal(loaded ? projects : []),
            loaded: signal(loaded),
            failed: signal(failed),
            retrieveProjects: () => {},
          },
        },
      ],
    });
    const fixture = TestBed.createComponent(ProjectListComponent);
    fixture.componentInstance.activeOrgOnly = activeOrgOnly;
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  const footerText = (el: HTMLElement) =>
    el.querySelector(".gt-panel__footer")?.textContent?.replace(/\s+/g, " ");

  it("shows the count and a View all link when Home caps the list", () => {
    const el = render(11);
    expect(el.querySelectorAll("gt-list-row").length).toBe(HOME_PROJECT_LIMIT);
    expect(footerText(el)).toContain("10 of 11 projects");
    const link = el.querySelector<HTMLAnchorElement>(
      ".gt-panel__footer-actions a",
    )!;
    expect(link.textContent?.trim()).toBe("View all projects");
    expect(link.getAttribute("href")).toBe("/acme/projects");
  });

  it("has no footer when every project fits", () => {
    const el = render(HOME_PROJECT_LIMIT);
    expect(el.querySelector(".gt-panel__footer-actions a")).toBeNull();
    expect(footerText(el)?.trim() ?? "").toBe("");
  });

  it("shows only the active org on Home", () => {
    const el = render(2);
    const titles = [...el.querySelectorAll(".org-projects__title")];
    expect(titles.map((t) => t.textContent?.trim())).toEqual(["Acme"]);
    expect(el.querySelectorAll("gt-list-row").length).toBe(2);
  });

  it("keeps the org on Home while its details load", () => {
    const el = render(2, false, { detailLoaded: false });
    expect(el.querySelector(".org-projects__title")?.textContent?.trim()).toBe(
      "Acme",
    );
    expect(el.querySelectorAll("gt-list-row").length).toBe(2);
  });

  const newProject = (el: HTMLElement) =>
    el.querySelector(".org-projects__header a");

  it("hides New project on Home from a member who can't create one", () => {
    expect(newProject(render(2, false, { canWrite: false }))).toBeNull();
  });

  it("keeps New project on Home while the org is the first-org fallback", () => {
    const el = render(2, false, { canWrite: false, selected: null });
    expect(newProject(el)?.textContent?.trim()).toBe("New project");
  });

  it("lists every project on the Projects page", () => {
    const el = render(11, true);
    expect(el.querySelectorAll("gt-list-row").length).toBe(11);
    expect(el.querySelector(".gt-panel__footer-actions a")).toBeNull();
  });

  it("shows skeleton rows, not the empty state, while projects load", () => {
    const el = render(3, true, { loaded: false });
    expect(el.querySelector("gt-skeleton-rows")).not.toBeNull();
    expect(el.textContent).not.toContain("No projects yet");
  });

  it("says the projects failed to load instead of showing none", () => {
    const el = render(3, true, { loaded: false, failed: true });
    expect(el.querySelector("gt-load-error")).not.toBeNull();
    expect(el.textContent).not.toContain("No projects yet");
  });
});
