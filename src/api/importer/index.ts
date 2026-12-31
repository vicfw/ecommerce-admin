import { apiClient, type AxiosResponse } from "../axios";

export type ImportRunMode = "full" | "price_stock" | "categories_only";
export type ImportRunStatus =
  | "queued"
  | "running"
  | "completed"
  | "failed"
  | "aborted"
  | "canceled";

export type ImportRun = {
  id: number;
  sourceKey: string;
  mode: ImportRunMode;
  status: ImportRunStatus;
  triggeredBy: string;
  totalItems: number;
  processedItems: number;
  createdItems: number;
  updatedItems: number;
  skippedItems: number;
  deactivatedItems: number;
  quarantinedItems: number;
  failedItems: number;
  errorSummary?: string | null;
  startedAt: string | null;
  finishedAt: string | null;
  createdAt: string;
};

export type ImportSource = {
  id: number;
  key: string;
  name: string;
  baseUrl: string;
  isActive: boolean;
  markupToman: number;
  currencyUnit: "toman" | "rial";
  config: {
    priceStockCron?: string;
    excludeBackorders?: boolean;
    [key: string]: unknown;
  };
  schemaFingerprint: string | null;
  lastSyncedAt: string | null;
  latestRun: ImportRun | null;
  unresolvedQuarantineCount: number;
};

export type QuarantineItem = {
  id: number;
  runId: number | null;
  sourceKey: string;
  externalId: string;
  entityType: string;
  reason: string;
  details: string | null;
  resolved: boolean;
  createdAt: string;
};

export const getImportSources = async () => {
  const res = await apiClient.get<
    AxiosResponse<{ sources: ImportSource[]; registeredProviders: string[] }>
  >("/admin/importer/sources");
  return res.data.data;
};

export const updateImportSource = async (
  key: string,
  payload: Partial<Pick<ImportSource, "markupToman" | "isActive" | "baseUrl">>,
) => {
  const res = await apiClient.patch<AxiosResponse<ImportSource>>(
    `/admin/importer/sources/${key}`,
    payload,
  );
  return res.data.data;
};

export const getImportRuns = async (limit = 20) => {
  const res = await apiClient.get<AxiosResponse<ImportRun[]>>(
    `/admin/importer/runs?limit=${limit}`,
  );
  return res.data.data;
};

export const triggerImportRun = async (
  sourceKey: string,
  mode: ImportRunMode,
) => {
  const res = await apiClient.post<AxiosResponse<ImportRun>>(
    "/admin/importer/runs",
    { sourceKey, mode },
  );
  return res.data.data;
};

export const cancelImportRun = async (runId: number) => {
  const res = await apiClient.post<AxiosResponse<ImportRun>>(
    `/admin/importer/runs/${runId}/cancel`,
  );
  return res.data.data;
};

export const getQuarantineItems = async (resolved = false) => {
  const res = await apiClient.get<AxiosResponse<QuarantineItem[]>>(
    `/admin/importer/quarantine?resolved=${resolved}`,
  );
  return res.data.data;
};

export const resolveQuarantineItem = async (id: number) => {
  const res = await apiClient.patch<AxiosResponse<QuarantineItem>>(
    `/admin/importer/quarantine/${id}/resolve`,
  );
  return res.data.data;
};
