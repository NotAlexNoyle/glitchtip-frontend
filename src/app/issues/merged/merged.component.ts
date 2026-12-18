import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  OnInit,
} from "@angular/core";
import { MergedService } from "./merged.service";
import { MatCheckbox } from "@angular/material/checkbox";
import { LoadingButtonComponent } from "src/app/shared/loading-button/loading-button.component";
import { LoadErrorComponent } from "src/app/shared/load-error/load-error.component";
import { LoadingOverlayComponent } from "src/app/shared/loading-overlay/loading-overlay.component";
import { SkeletonRowsComponent } from "src/app/shared/skeleton/skeleton-rows.component";
import { PanelComponent } from "src/app/shared/panel/panel.component";
import { ListComponent } from "src/app/shared/list/list.component";
import { ListRowComponent } from "src/app/shared/list/list-row.component";
import { EmptyStateComponent } from "src/app/shared/empty-state/empty-state.component";

@Component({
  imports: [
    MatCheckbox,
    LoadingButtonComponent,
    LoadErrorComponent,
    LoadingOverlayComponent,
    SkeletonRowsComponent,
    PanelComponent,
    ListComponent,
    ListRowComponent,
    EmptyStateComponent,
  ],
  templateUrl: "./merged.component.html",
  styleUrl: "./merged.component.scss",
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [MergedService],
})
export class MergedComponent implements OnInit {
  issueID = input.required<string>({ alias: "issue-id" });
  orgSlug = input.required<string>({ alias: "org-slug" });
  service = inject(MergedService);
  hashes = this.service.hashes;
  loaded = this.service.loaded;
  reloading = this.service.reloading;
  unmerging = this.service.unmerging;
  failed = this.service.failed;
  selectedCount = computed(() => this.service.selectedHashes().length);

  allowUnmerge = computed(() => {
    const selectedHashes = this.service.selectedHashes().length;
    const hashesLength = this.hashes().length;
    return selectedHashes > 0 && selectedHashes < hashesLength;
  });

  ngOnInit() {
    this.service.setParams(this.orgSlug(), this.issueID());
  }

  toggleCheck(id: string) {
    this.service.toggleHash(id);
  }

  retry() {
    this.service.reload();
  }

  unmerge() {
    this.service.unmerge();
  }
}
