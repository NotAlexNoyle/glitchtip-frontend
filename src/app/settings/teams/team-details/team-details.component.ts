import {
  Component,
  input,
  ChangeDetectionStrategy,
  computed,
  DestroyRef,
  effect,
  inject,
} from "@angular/core";
import { DatePipe } from "@angular/common";
import { RouterLink, RouterLinkActive, RouterOutlet } from "@angular/router";
import { MatTabsModule } from "@angular/material/tabs";
import { PageHeaderComponent } from "src/app/shared/detail/page-header/page-header.component";
import { BackLinkComponent } from "src/app/shared/detail/back-link/back-link.component";
import { TopAppBar } from "src/app/shared/top-app-bar/top-app-bar";
import { LoadingRegionComponent } from "src/app/shared/skeleton/loading-region.component";
import { SkeletonComponent } from "src/app/shared/skeleton/skeleton.component";
import { TeamsService } from "src/app/api/teams/teams.service";
import { ProjectSettingsService } from "src/app/settings/projects/project-settings.service";

@Component({
  templateUrl: "./team-details.component.html",
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [
    RouterLink,
    MatTabsModule,
    RouterLinkActive,
    RouterOutlet,
    PageHeaderComponent,
    BackLinkComponent,
    TopAppBar,
    DatePipe,
    SkeletonComponent,
    LoadingRegionComponent,
  ],
})
export class TeamDetailsComponent {
  orgSlug = input.required<string>({ alias: "org-slug" });
  teamSlug = input.required<string>({ alias: "team-slug" });
  navLinks = [
    {
      path: "members",
      label: $localize`Members`,
    },
    {
      path: "projects",
      label: $localize`Projects`,
    },
    {
      path: "settings",
      label: $localize`Settings`,
    },
  ];

  private teamsService = inject(TeamsService);
  private projectSettingsService = inject(ProjectSettingsService);
  team = this.teamsService.team;
  /** Tab counts, shown once known (including 0). */
  tabCounts = computed<Record<string, number | undefined>>(() => ({
    members: this.teamsService.teamMemberCount(),
    projects: this.projectSettingsService.projectsOnTeamCount(),
  }));

  /** Tab count not yet loaded and not failed. */
  tabCountPending = computed<Record<string, boolean>>(() => ({
    members:
      this.tabCounts()["members"] === undefined &&
      !this.teamsService.teamMembersFailed(),
    projects:
      this.tabCounts()["projects"] === undefined &&
      !this.projectSettingsService.projectsOnTeamFailed(),
  }));
  teamLoading = computed(
    () => !this.teamsService.teamLoaded() && !this.teamsService.teamFailed(),
  );

  constructor() {
    // Keys the team and its projects for every tab; Members loads its roster.
    effect(() => {
      const orgSlug = this.orgSlug();
      const teamSlug = this.teamSlug();
      this.teamsService.setTeamKey(orgSlug, teamSlug);
      this.projectSettingsService.setProjectsOnTeamKey(orgSlug, teamSlug);
    });
    // Coming back to the team later loads it fresh.
    inject(DestroyRef).onDestroy(() => {
      this.teamsService.setTeamKey("", "");
      this.projectSettingsService.setProjectsOnTeamKey("", "");
    });
  }
}
