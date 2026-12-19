import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import ToggleButton from "@mui/material/ToggleButton";
import ToggleButtonGroup from "@mui/material/ToggleButtonGroup";
import Typography from "@mui/material/Typography";
import {
  DataGrid,
  type GridColDef,
  type GridPaginationModel,
  type GridSortModel,
} from "@mui/x-data-grid";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Link as RouterLink, useNavigate } from "react-router";

import { DailyTotalsChart } from "../components/DailyTotalsChart";
import { EmptyFrame } from "../components/EmptyFrame";
import { AlertIcon, PlusIcon } from "../components/icons";
import { LockWeekDialog } from "../components/LockWeekDialog";
import { PageHeader } from "../components/PageHeader";
import { fetchMe } from "../lib/api";
import { fetchEntries, fetchTotals, type Entry } from "../lib/entries";
import { isoDate, longDate, shortDate } from "../lib/timeEntry";

const MONTH = new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric" });

/** Review entries: hours per day with public holidays, and the entries table (Admins: everyone's too). */
export function ReviewPage() {
  const navigate = useNavigate();
  const me = useQuery({ queryKey: ["me"], queryFn: fetchMe });
  const isAdmin = me.data?.roles.includes("Admin") ?? false;
  const [everyone, setEveryone] = useState(false);
  const [sortModel, setSortModel] = useState<GridSortModel>([{ field: "entryDate", sort: "desc" }]);
  const [paging, setPaging] = useState<GridPaginationModel>({ page: 0, pageSize: 20 });
  const [lockOpen, setLockOpen] = useState(false);
  const [lockedMonday, setLockedMonday] = useState<string | null>(null);

  const [now] = useState(() => new Date());
  const from = isoDate(new Date(now.getFullYear(), now.getMonth(), 1));
  const to = isoDate(new Date(now.getFullYear(), now.getMonth() + 1, 0));
  const month = MONTH.format(now);

  const showEveryone = everyone && isAdmin;
  const sort = sortModel[0]?.sort ? { field: sortModel[0].field, dir: sortModel[0].sort } : null;
  const entries = useQuery({
    queryKey: ["entries", showEveryone, paging, sort],
    queryFn: () =>
      fetchEntries({ everyone: showEveryone, page: paging.page, size: paging.pageSize, sort }),
    placeholderData: (previous) => previous,
  });
  const totals = useQuery({
    queryKey: ["daily-totals", from, to],
    queryFn: () => fetchTotals(from, to),
  });

  const columns: GridColDef<Entry>[] = [
    {
      field: "entryDate",
      headerName: "Date",
      width: 170,
      cellClassName: "mono",
      valueFormatter: (v: string) => longDate(v),
    },
    ...(showEveryone
      ? [{ field: "userId", headerName: "Person", width: 180 } satisfies GridColDef<Entry>]
      : []),
    {
      field: "hours",
      headerName: "Hours",
      type: "number",
      width: 110,
      cellClassName: "mono",
      valueFormatter: (v: number) => `${String(v)} h`,
    },
    { field: "note", headerName: "Note", flex: 1, minWidth: 200, sortable: false },
  ];

  return (
    <>
      <PageHeader
        title="Review entries"
        description={
          isAdmin
            ? "Hours per day, and entries newest first. As an Admin you can see everyone’s entries and lock a week."
            : "Your hours per day, and every entry newest first."
        }
        action={
          <Box sx={{ display: "flex", gap: 1 }}>
            {isAdmin && (
              <Button variant="outlined" color="inherit" onClick={() => setLockOpen(true)}>
                Lock a week
              </Button>
            )}
            <Button
              variant="contained"
              startIcon={<PlusIcon />}
              component={RouterLink}
              to="/record"
            >
              Record a time entry
            </Button>
          </Box>
        }
      />
      {lockedMonday && (
        <Alert severity="success" sx={{ mb: 2 }} onClose={() => setLockedMonday(null)}>
          Week of {shortDate(lockedMonday)} is locked.
        </Alert>
      )}
      <Card variant="outlined" sx={{ p: 2.5, mb: 3 }}>
        <Box sx={{ display: "flex", alignItems: "baseline", gap: 1.5, mb: 1.5 }}>
          <Typography variant="h2" sx={{ fontSize: 16 }}>
            Your hours per day
          </Typography>
          <Typography sx={{ color: "text.secondary", fontSize: 13 }}>{month}</Typography>
        </Box>
        {totals.data && !totals.data.holidaysAvailable && (
          <Alert severity="warning" role="status" icon={<AlertIcon />} sx={{ mb: 1.5 }}>
            <b>Public holidays aren’t marked.</b> The holidays service didn’t answer. Your hours are
            shown as usual.
          </Alert>
        )}
        {totals.isError && <Alert severity="error">{totals.error.message}</Alert>}
        {totals.data && <DailyTotalsChart totals={totals.data} from={from} to={to} title={month} />}
      </Card>
      <Box sx={{ display: "flex", alignItems: "center", gap: 2, mb: 1.5 }}>
        {isAdmin ? (
          <ToggleButtonGroup
            exclusive
            size="small"
            value={showEveryone ? "everyone" : "mine"}
            onChange={(_e, v: string | null) => {
              if (v) {
                setEveryone(v === "everyone");
                setPaging((p) => ({ ...p, page: 0 }));
              }
            }}
            aria-label="Whose entries"
          >
            <ToggleButton value="mine">My entries</ToggleButton>
            <ToggleButton value="everyone">Everyone's entries</ToggleButton>
          </ToggleButtonGroup>
        ) : (
          <Typography variant="h2" sx={{ fontSize: 16 }}>
            Your entries
          </Typography>
        )}
        <Typography sx={{ color: "text.secondary", fontSize: 13 }}>
          {showEveryone ? "All people · " : ""}Newest first · select a column to sort
        </Typography>
      </Box>
      {entries.isError && <Alert severity="error">{entries.error.message}</Alert>}
      {entries.data && entries.data.totalElements === 0 ? (
        <EmptyFrame
          title="No entries yet"
          message="When you record hours, they show up here newest first and on the chart above."
          action={
            <Button
              variant="contained"
              startIcon={<PlusIcon />}
              onClick={() => void navigate("/record")}
            >
              Record a time entry
            </Button>
          }
        />
      ) : (
        <Card variant="outlined">
          <DataGrid
            rows={entries.data?.content ?? []}
            columns={columns}
            loading={entries.isPending}
            rowCount={entries.data?.totalElements ?? 0}
            paginationMode="server"
            sortingMode="server"
            paginationModel={paging}
            onPaginationModelChange={setPaging}
            sortModel={sortModel}
            onSortModelChange={setSortModel}
            pageSizeOptions={[10, 20, 50, 100]}
            disableColumnMenu
            disableRowSelectionOnClick
            disableVirtualization
            autoHeight
            sx={{
              border: 0,
              "& .MuiDataGrid-columnHeaderTitle": {
                fontWeight: 700,
                fontSize: 12,
                color: "text.secondary",
              },
              "& .mono": {
                fontFamily: "ui-monospace, 'SF Mono', Menlo, Consolas, monospace",
                fontSize: 13,
              },
            }}
          />
        </Card>
      )}
      {isAdmin && (
        <LockWeekDialog
          open={lockOpen}
          onClose={() => setLockOpen(false)}
          onLocked={setLockedMonday}
        />
      )}
    </>
  );
}
