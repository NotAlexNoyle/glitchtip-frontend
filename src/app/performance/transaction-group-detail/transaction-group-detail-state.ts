import {
  computed,
  inject,
  Injectable,
  linkedSignal,
  resource,
  signal,
} from "@angular/core";
import { OrganizationsService } from "src/app/api/organizations.service";
import { client } from "src/app/shared/api/api";
import { nullIfNotFound } from "src/app/shared/api/api-errors";
import { loadState, resourceValue } from "src/app/shared/signal.utils";
import { operations } from "src/app/api/api-schema";

type Spans =
  operations["apps_performance_api_list_transaction_spans"]["responses"][200]["content"]["application/json"];

interface LoadedSpans {
  value: Spans | undefined;
  loading: boolean;
  id: number | undefined;
}

interface DetailParams {
  orgSlug: string;
  id: number;
  start?: string;
  end?: string;
}

@Injectable()
export class TransactionGroupDetailService {
  private organizationsService = inject(OrganizationsService);
  #params = signal<DetailParams | undefined>(undefined);
  // The group ignores the time range, so a range change doesn't refetch it.
  #groupKey = computed(
    () => {
      const p = this.#params();
      return p ? { orgSlug: p.orgSlug, id: p.id } : undefined;
    },
    { equal: (a, b) => a?.orgSlug === b?.orgSlug && a?.id === b?.id },
  );
  #transactionGroupResource = resource({
    params: () => ({ params: this.#groupKey() }),
    loader: async ({ params }) => {
      if (!params.params) {
        return undefined;
      }
      const { data, response } = await client.GET(
        "/api/0/organizations/{organization_id_or_slug}/transaction-groups/{id}/",
        {
          params: {
            path: {
              ...this.organizationsService.orgPath(params.params.orgSlug),
              id: params.params.id,
            },
          },
        },
      );
      return nullIfNotFound(data, response);
    },
  });

  #spansResource = resource({
    params: () => ({ params: this.#params() }),
    loader: async ({ params }) => {
      if (!params.params) {
        return undefined;
      }
      const { data, response } = await client.GET(
        "/api/0/organizations/{organization_id_or_slug}/transaction-groups/{id}/spans/",
        {
          params: {
            path: {
              ...this.organizationsService.orgPath(params.params.orgSlug),
              id: params.params.id,
            },
            query: {
              start: params.params.start,
              end: params.params.end,
            },
          },
        },
      );
      if (!data) {
        throw new Error(`Spans request failed (${response.status})`);
      }
      return data;
    },
  });

  setParams(orgSlug: string, id: number, start?: string, end?: string) {
    this.#params.set({ orgSlug, id, start, end });
  }
  transactionGroup = computed(() =>
    resourceValue(this.#transactionGroupResource),
  );
  loading = computed(() => this.#transactionGroupResource.isLoading());
  // Keep the last spans while the same group reloads, so the card holds its size.
  spans = linkedSignal<LoadedSpans, Spans | undefined>({
    source: () => ({
      value: this.#spansResource.hasValue()
        ? this.#spansResource.value()
        : undefined,
      loading: this.#spansResource.isLoading(),
      id: this.#params()?.id,
    }),
    computation: (next, prev) =>
      prev &&
      next.value === undefined &&
      next.loading &&
      prev.source.id === next.id
        ? prev.value
        : next.value,
  });
  spansLoading = computed(() => this.#spansResource.isLoading());
  failed = loadState(this.#transactionGroupResource).failed;
  spansFailed = loadState(this.#spansResource).failed;

  reload() {
    this.#transactionGroupResource.reload();
  }

  reloadSpans() {
    this.#spansResource.reload();
  }
}
