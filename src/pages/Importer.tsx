import Box from "@mui/material/Box";
import Alert from "@mui/material/Alert";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import LinearProgress from "@mui/material/LinearProgress";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import { Title, useNotify } from "react-admin";
import {
  cancelImportRun,
  getImportRuns,
  getImportSources,
  getQuarantineItems,
  resolveQuarantineItem,
  triggerImportRun,
  updateImportSource,
  type ImportRunMode,
  type ImportRunStatus,
} from "../api/importer";

const statusColor = (
  status: ImportRunStatus,
): "default" | "info" | "success" | "error" | "warning" => {
  switch (status) {
    case "completed":
      return "success";
    case "running":
    case "queued":
      return "info";
    case "failed":
    case "aborted":
      return "error";
    case "canceled":
      return "warning";
    default:
      return "default";
  }
};

export const Importer = () => {
  const notify = useNotify();
  const qc = useQueryClient();
  const [markupDrafts, setMarkupDrafts] = useState<Record<string, string>>({});
  const wasActiveRun = useRef(false);

  const sourcesQuery = useQuery({
    queryKey: ["importer", "sources"],
    queryFn: getImportSources,
  });

  const runsQuery = useQuery({
    queryKey: ["importer", "runs"],
    queryFn: () => getImportRuns(20),
    refetchInterval: (query) => {
      const rows = query.state.data ?? [];
      const hasActive = rows.some(
        (r) => r.status === "queued" || r.status === "running",
      );
      return hasActive ? 3000 : false;
    },
  });

  const quarantineQuery = useQuery({
    queryKey: ["importer", "quarantine"],
    queryFn: () => getQuarantineItems(false),
  });

  const hasActiveRun = (runsQuery.data ?? []).some(
    (r) => r.status === "queued" || r.status === "running",
  );

  // Refresh sources, quarantine, and catalog caches when an active run finishes.
  useEffect(() => {
    if (wasActiveRun.current && !hasActiveRun) {
      qc.invalidateQueries({ queryKey: ["importer", "sources"] });
      qc.invalidateQueries({ queryKey: ["importer", "quarantine"] });
      qc.invalidateQueries({ queryKey: ["product"] });
      qc.invalidateQueries({ queryKey: ["category"] });
      qc.invalidateQueries({ queryKey: ["brand"] });
    }
    wasActiveRun.current = hasActiveRun;
  }, [hasActiveRun, qc]);

  const invalidateImporter = () => {
    qc.invalidateQueries({ queryKey: ["importer"] });
  };

  const saveMarkupMutation = useMutation({
    mutationFn: ({ key, markupToman }: { key: string; markupToman: number }) =>
      updateImportSource(key, { markupToman }),
    onSuccess: () => {
      notify("Markup updated", { type: "success" });
      invalidateImporter();
    },
    onError: () => notify("Failed to update markup", { type: "error" }),
  });

  const triggerMutation = useMutation({
    mutationFn: ({
      sourceKey,
      mode,
    }: {
      sourceKey: string;
      mode: ImportRunMode;
    }) => triggerImportRun(sourceKey, mode),
    onSuccess: () => {
      notify("Import run queued", { type: "success" });
      invalidateImporter();
    },
    onError: (err: unknown) => {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || "Failed to start import run";
      notify(msg, { type: "error" });
    },
  });

  const cancelMutation = useMutation({
    mutationFn: (runId: number) => cancelImportRun(runId),
    onSuccess: () => {
      notify("Run canceled", { type: "info" });
      invalidateImporter();
    },
    onError: () => notify("Failed to cancel run", { type: "error" }),
  });

  const resolveMutation = useMutation({
    mutationFn: (id: number) => resolveQuarantineItem(id),
    onSuccess: () => {
      notify("Quarantine item resolved", { type: "success" });
      invalidateImporter();
    },
    onError: () => notify("Failed to resolve item", { type: "error" }),
  });

  const sources = sourcesQuery.data?.sources ?? [];
  const runs = runsQuery.data ?? [];
  const quarantine = quarantineQuery.data ?? [];
  const isLoading =
    sourcesQuery.isLoading || runsQuery.isLoading || quarantineQuery.isLoading;
  const hasLoadError =
    sourcesQuery.isError || runsQuery.isError || quarantineQuery.isError;

  const retryLoad = () => {
    void Promise.all([
      sourcesQuery.refetch(),
      runsQuery.refetch(),
      quarantineQuery.refetch(),
    ]);
  };

  return (
    <Box sx={{ p: 3, display: "flex", flexDirection: "column", gap: 3 }}>
      <Title title="Product Importer" />

      <Box>
        <Typography variant="h5" sx={{ fontWeight: 700, mb: 0.5 }}>
          Product Importer
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Sync supplier catalogs, manage price markup, and review quarantined items.
        </Typography>
      </Box>

      {isLoading && <LinearProgress aria-label="Loading importer data" />}
      {hasLoadError && (
        <Alert
          severity="error"
          action={
            <Button color="inherit" size="small" onClick={retryLoad}>
              Retry
            </Button>
          }
        >
          Could not load importer data. Check the API connection and try again.
        </Alert>
      )}
      {!isLoading && !hasLoadError && sources.length === 0 && (
        <Alert severity="info">
          No importer sources are configured. Apply the backend migrations to
          initialize the default supplier.
        </Alert>
      )}

      {/* Sources */}
      {sources.map((source) => {
        const draftValue =
          markupDrafts[source.key] ?? String(source.markupToman);
        const activeRun = runs.find(
          (r) =>
            r.sourceKey === source.key &&
            (r.status === "queued" || r.status === "running"),
        );

        return (
          <Box
            key={source.key}
            sx={{
              p: 3,
              borderRadius: 2,
              border: "1px solid",
              borderColor: "divider",
              bgcolor: "background.paper",
              display: "flex",
              flexDirection: "column",
              gap: 2,
            }}
          >
            <Box
              sx={{
                display: "flex",
                flexWrap: "wrap",
                justifyContent: "space-between",
                alignItems: "center",
                gap: 2,
              }}
            >
              <Box>
                <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                  <Typography variant="h6" sx={{ fontWeight: 700 }}>
                    {source.name}
                  </Typography>
                  <Chip
                    size="small"
                    label={source.isActive ? "Active" : "Disabled"}
                    color={source.isActive ? "success" : "default"}
                  />
                  {source.unresolvedQuarantineCount > 0 && (
                    <Chip
                      size="small"
                      color="warning"
                      label={`${source.unresolvedQuarantineCount} quarantined`}
                    />
                  )}
                </Box>
                <Typography variant="body2" color="text.secondary">
                  {source.baseUrl} · Schedule:{" "}
                  {source.config?.priceStockCron ?? "0 8,20 * * *"} · Last sync:{" "}
                  {source.lastSyncedAt
                    ? new Date(source.lastSyncedAt).toLocaleString()
                    : "Never"}
                </Typography>
              </Box>

              <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
                <Button
                  variant="contained"
                  disabled={Boolean(activeRun) || triggerMutation.isPending}
                  onClick={() =>
                    triggerMutation.mutate({
                      sourceKey: source.key,
                      mode: "price_stock",
                    })
                  }
                >
                  Sync Price & Stock
                </Button>
                <Button
                  variant="outlined"
                  disabled={Boolean(activeRun) || triggerMutation.isPending}
                  onClick={() =>
                    triggerMutation.mutate({
                      sourceKey: source.key,
                      mode: "full",
                    })
                  }
                >
                  Full Sync
                </Button>
                <Button
                  variant="outlined"
                  disabled={Boolean(activeRun) || triggerMutation.isPending}
                  onClick={() =>
                    triggerMutation.mutate({
                      sourceKey: source.key,
                      mode: "categories_only",
                    })
                  }
                >
                  Categories Only
                </Button>
                {activeRun && (
                  <Button
                    variant="outlined"
                    color="error"
                    onClick={() => cancelMutation.mutate(activeRun.id)}
                  >
                    Cancel Run #{activeRun.id}
                  </Button>
                )}
              </Box>
            </Box>

            {activeRun && (
              <Box>
                <Typography variant="caption" color="text.secondary">
                  Run #{activeRun.id} ({activeRun.mode}) — {activeRun.status}:{" "}
                  {activeRun.processedItems}/{activeRun.totalItems || "?"} processed
                </Typography>
                <LinearProgress sx={{ mt: 0.5 }} />
              </Box>
            )}

            <Box sx={{ display: "flex", gap: 2, alignItems: "center" }}>
              <TextField
                label="Markup (Toman)"
                type="number"
                size="small"
                value={draftValue}
                onChange={(e) =>
                  setMarkupDrafts((prev) => ({
                    ...prev,
                    [source.key]: e.target.value,
                  }))
                }
                sx={{ width: 200 }}
              />
              <Button
                variant="outlined"
                disabled={saveMarkupMutation.isPending}
                onClick={() => {
                  const val = Number(draftValue);
                  if (!Number.isFinite(val) || val < 0) {
                    notify("Enter a valid non-negative markup", {
                      type: "warning",
                    });
                    return;
                  }
                  saveMarkupMutation.mutate({
                    key: source.key,
                    markupToman: Math.round(val),
                  });
                }}
              >
                Save Markup
              </Button>
            </Box>
          </Box>
        );
      })}

      {/* Recent Runs */}
      <Box
        sx={{
          p: 3,
          borderRadius: 2,
          border: "1px solid",
          borderColor: "divider",
          bgcolor: "background.paper",
        }}
      >
        <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>
          Recent Sync Runs
        </Typography>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>ID</TableCell>
              <TableCell>Source</TableCell>
              <TableCell>Mode</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Created / Updated</TableCell>
              <TableCell>Skipped / Deactivated</TableCell>
              <TableCell>Quarantined</TableCell>
              <TableCell>Started</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {runs.map((run) => (
              <TableRow key={run.id}>
                <TableCell>#{run.id}</TableCell>
                <TableCell>{run.sourceKey}</TableCell>
                <TableCell>{run.mode}</TableCell>
                <TableCell>
                  <Chip
                    size="small"
                    label={run.status}
                    color={statusColor(run.status)}
                  />
                </TableCell>
                <TableCell>
                  {run.createdItems} / {run.updatedItems}
                </TableCell>
                <TableCell>
                  {run.skippedItems} / {run.deactivatedItems}
                </TableCell>
                <TableCell>{run.quarantinedItems}</TableCell>
                <TableCell>
                  {run.startedAt
                    ? new Date(run.startedAt).toLocaleString()
                    : "Queued"}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Box>

      {/* Quarantine */}
      <Box
        sx={{
          p: 3,
          borderRadius: 2,
          border: "1px solid",
          borderColor: "divider",
          bgcolor: "background.paper",
        }}
      >
        <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>
          Unresolved Quarantine ({quarantine.length})
        </Typography>
        {quarantine.length === 0 ? (
          <Typography variant="body2" color="text.secondary">
            No unresolved quarantine issues.
          </Typography>
        ) : (
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Source</TableCell>
                <TableCell>External ID</TableCell>
                <TableCell>Reason</TableCell>
                <TableCell>Details</TableCell>
                <TableCell align="right">Action</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {quarantine.map((item) => (
                <TableRow key={item.id}>
                  <TableCell>{item.sourceKey}</TableCell>
                  <TableCell>{item.externalId}</TableCell>
                  <TableCell>
                    <Chip size="small" color="warning" label={item.reason} />
                  </TableCell>
                  <TableCell>{item.details}</TableCell>
                  <TableCell align="right">
                    <Button
                      size="small"
                      onClick={() => resolveMutation.mutate(item.id)}
                    >
                      Resolve
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </Box>
    </Box>
  );
};
