import {
  Component,
  ChangeDetectionStrategy,
  computed,
  inject,
} from "@angular/core";
import { toSignal } from "@angular/core/rxjs-interop";
import { FormControl, FormGroup, ReactiveFormsModule } from "@angular/forms";
import { MatIconModule } from "@angular/material/icon";
import { RouterLink } from "@angular/router";
import { FilterSearchComponent } from "src/app/shared/filter-search/filter-search";
import { LinksService } from "../links.service";
import { POPULAR_SDKS } from "../documentation/docs-nav";
import { platforms } from "src/app/settings/projects/new-project/platform-picker/platforms";

interface Guide {
  id: string;
  name: string;
}

const byName = (a: Guide, b: Guide) =>
  a.name.localeCompare(b.name, "en", { sensitivity: "base" });

// One row per language: its own guide is the row name, frameworks follow.
const ROWS = platforms
  .map((platform) => ({
    id: platform.id,
    name: platform.name,
    base: platform.integrations.find((i) => i.id === platform.id),
    frameworks: platform.integrations
      .filter((i) => i.id !== platform.id)
      .sort(byName),
  }))
  .sort(byName);

@Component({
  templateUrl: "./sdkdocs-index.component.html",
  styleUrl: "./sdkdocs-index.component.scss",
  imports: [
    RouterLink,
    ReactiveFormsModule,
    MatIconModule,
    FilterSearchComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SDKDocsIndexComponent {
  protected readonly registerLink = inject(LinksService).registerLink;
  protected readonly popular = POPULAR_SDKS;
  protected readonly searchForm = new FormGroup({
    query: new FormControl("", { nonNullable: true }),
  });
  protected readonly query = toSignal(
    this.searchForm.controls.query.valueChanges,
    { initialValue: "" },
  );

  // A language match keeps its row; otherwise matching frameworks show under it, uncounted.
  protected readonly rows = computed(() => {
    const q = this.query().trim().toLowerCase();
    const hit = (g: Guide) => g.name.toLowerCase().includes(q);
    return ROWS.flatMap((row) => {
      if (!q || hit(row)) {
        return [
          { ...row, matches: row.frameworks.length + (row.base ? 1 : 0) },
        ];
      }
      const frameworks = row.frameworks.filter(hit);
      return frameworks.length
        ? [{ ...row, frameworks, matches: frameworks.length }]
        : [];
    });
  });

  protected readonly count = computed(() =>
    this.rows().reduce((n, row) => n + row.matches, 0),
  );
}
