import { computed, inject, Injectable, resource, signal } from "@angular/core";
import { MatSnackBar } from "@angular/material/snack-bar";
import { OrganizationsService } from "src/app/api/organizations.service";
import { loadState, resourceValue } from "src/app/shared/signal.utils";
import { client } from "src/app/shared/api/api";

@Injectable()
export class MergedService {
  private organizationsService = inject(OrganizationsService);
  orgSlug = signal<string | undefined>(undefined);
  issueID = signal<number | undefined>(undefined);
  selectedHashes = signal<string[]>([]);
  private snackbar = inject(MatSnackBar);
  private hashesResource = resource({
    params: () => {
      const issueID = this.issueID();
      const orgSlug = this.orgSlug();
      return issueID && orgSlug ? { issueID, orgSlug } : undefined;
    },
    loader: async ({ params }) => {
      const { data, error } = await client.GET(
        "/api/0/organizations/{organization_id_or_slug}/issues/{issue_id}/hashes/",
        {
          params: {
            path: {
              issue_id: params.issueID,
              ...this.organizationsService.orgPath(params.orgSlug),
            },
          },
        },
      );
      if (error || !data) throw new Error("Hashes could not be loaded");
      return data;
    },
  });
  hashes = computed(() => resourceValue(this.hashesResource) ?? []);
  readonly #state = loadState(this.hashesResource);
  loaded = this.#state.loaded;
  failed = this.#state.failed;
  reloading = this.#state.reloading;
  #unmerging = signal(false);
  readonly unmerging = this.#unmerging.asReadonly();

  reload() {
    this.hashesResource.reload();
  }

  setParams(orgSlug: string, issueID: string) {
    this.orgSlug.set(orgSlug);
    this.issueID.set(+issueID);
  }

  toggleHash(hashId: string) {
    this.selectedHashes.update((selectedHashes) => {
      if (selectedHashes.includes(hashId)) {
        return selectedHashes.filter((hash) => hash !== hashId);
      }
      return selectedHashes.concat([hashId]);
    });
  }

  /** Unmerge selected hash IDs. Do not unmerge all hashes of a single issue. */
  async unmerge() {
    const orgSlug = this.orgSlug();
    const issueID = this.issueID();
    const hashIDs = this.selectedHashes();
    if (!issueID || !orgSlug || !hashIDs.length) {
      return;
    }
    if (hashIDs.length === this.hashes().length) {
      console.warn("Attempted to unmerge all hashes on an issue.");
      return;
    }
    this.#unmerging.set(true);
    const request = client.DELETE(
      "/api/0/organizations/{organization_id_or_slug}/issues/{issue_id}/hashes/",
      {
        params: {
          path: {
            ...this.organizationsService.orgPath(orgSlug),
            issue_id: issueID,
          },
          query: { id: hashIDs },
        },
      },
    );
    const { response, error } = await request.finally(() =>
      this.#unmerging.set(false),
    );
    if (error) {
      this.snackbar.open($localize`Unable to unmerge selected hashes.`);
    }
    if (response.status === 202) {
      this.selectedHashes.set([]);
      this.hashesResource.reload();
      this.snackbar.open($localize`Unmerged seleced hashes.`);
    }
  }
}
