import { Injectable, computed, inject, resource, signal } from "@angular/core";
import { client } from "src/app/shared/api/api";
import { OrganizationsService } from "src/app/api/organizations.service";
import { apiResource } from "src/app/shared/api/api-resource-factory";
import { nullIfNotFound } from "src/app/shared/api/api-errors";
import { keepPreviousValue, loadState } from "src/app/shared/signal.utils";
import { getPaginator } from "src/app/shared/pagination.utils";

@Injectable()
export class ReleaseDetailService {
  private organizationsService = inject(OrganizationsService);
  params = signal<{ orgSlug: string; version: string } | undefined>(undefined);
  queryParams = signal<{ cursor: string | undefined } | undefined>(undefined);
  releaseFilesParams = computed(() => {
    const params = this.params();
    const queryParams = this.queryParams();
    if (!params || !queryParams) {
      return undefined;
    }
    return {
      orgSlug: params?.orgSlug,
      version: params?.version,
      cursor: queryParams?.cursor,
    };
  });
  #releaseResource = resource({
    params: () => this.params(),
    loader: async ({ params }) => {
      const { data, response } = await client.GET(
        "/api/0/organizations/{organization_id_or_slug}/releases/{version}/",
        {
          params: {
            path: {
              ...this.organizationsService.orgPath(params.orgSlug),
              version: params.version,
            },
          },
        },
      );
      return nullIfNotFound(data, response);
    },
  });
  #releaseFilesResource = apiResource.paginated(
    this.releaseFilesParams,
    (params) => ({
      url: "/api/0/organizations/{organization_id_or_slug}/releases/{version}/files/",
      options: {
        params: {
          path: {
            ...this.organizationsService.orgPath(params.orgSlug),
            version: params.version,
          },
          query: {
            cursor: params.cursor,
          },
        },
      },
    }),
  );
  // Keep the last page of files visible during a reload so the table doesn't blank out.
  #releaseFilesData = keepPreviousValue(
    () => this.#releaseFilesResource.value()?.data,
  );
  #pagination = keepPreviousValue(
    () => this.#releaseFilesResource.value()?.pagination,
  );
  readonly #releaseState = loadState(this.#releaseResource);
  release = computed(() =>
    this.#releaseResource.hasValue()
      ? this.#releaseResource.value()
      : undefined,
  );
  releaseFailed = this.#releaseState.failed;
  reloadRelease() {
    this.#releaseResource.reload();
  }
  releaseFiles = computed(() => this.#releaseFilesData() ?? []);
  errors = computed(() => this.#releaseFilesResource.serverError()?.detail);
  paginator = computed(() => getPaginator(this.#pagination()));
  loading = computed(
    () =>
      this.#releaseFilesResource.isLoading() ||
      this.#releaseResource.isLoading(),
  );
  settled = computed(
    () =>
      (this.#releaseFilesResource.hasValue() &&
        this.#releaseResource.hasValue()) ||
      !this.loading(),
  );
}
