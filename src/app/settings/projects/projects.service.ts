import { computed, inject, Injectable, resource, signal } from "@angular/core";
import { OrganizationsService } from "src/app/api/organizations.service";
import { client } from "src/app/shared/api/api";
import { loadState, resourceValue } from "src/app/shared/signal.utils";
import { getPaginationHeaders } from "src/app/shared/pagination.utils";

@Injectable()
export class SettingsProjectsService {
  private organizationsService = inject(OrganizationsService);
  orgSlug = signal<string>("");

  private projectsResource = resource({
    params: () => ({ orgSlug: this.orgSlug() }),
    loader: async ({ params }) => {
      if (!params.orgSlug) {
        return undefined;
      }
      const { data, error, response } = await client.GET(
        "/api/0/organizations/{organization_id_or_slug}/projects/",
        {
          params: {
            path: this.organizationsService.orgPath(params.orgSlug),
          },
        },
      );
      // Throw so a failed load is an error state, never "you have no projects".
      if (error) throw new Error("Projects could not be loaded");
      const pagination = getPaginationHeaders(response);
      return { data, pagination };
    },
  });
  projects = computed(() => resourceValue(this.projectsResource)?.data);
  readonly #state = loadState(this.projectsResource);
  loaded = this.#state.loaded;
  failed = this.#state.failed;

  reload() {
    this.projectsResource.reload();
  }
}
