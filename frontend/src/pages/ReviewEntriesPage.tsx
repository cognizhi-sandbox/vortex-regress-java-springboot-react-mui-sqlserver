import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import FormLabel from "@mui/material/FormLabel";
import OutlinedInput from "@mui/material/OutlinedInput";
import Switch from "@mui/material/Switch";
import { useTheme } from "@mui/material/styles";
import Typography from "@mui/material/Typography";
import useMediaQuery from "@mui/material/useMediaQuery";
import { BarChart } from "@mui/x-charts/BarChart";
import { useDrawingArea, useXScale } from "@mui/x-charts/hooks";
import { DataGrid, type GridColDef } from "@mui/x-data-grid";
import { keepPreviousData, useMutation, useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { Link as RouterLink } from "react-router";

import { RequireSignIn } from "../auth/RequireSignIn";
import { useSignIn } from "../auth/session";
import { AreaIcon } from "../components/AreaIcon";
import { EmptyState } from "../components/EmptyState";
import { ErrorState } from "../components/ErrorState";
import { LoadingState } from "../components/LoadingState";
import { PageHeader } from "../components/PageHeader";
import { ApiError, fetchMe, retryUnlessRefused } from "../lib/api";
import {
  CHART_DAYS,
  addDays,
  dayWithWeekday,
  fetchDailyTotals,
  fetchEntries,
  fullDay,
  hoursText,
  lockWeek,
  rangeLabel,
  shortDay,
  stamp,
  todayLocal,
  weekRange,
  weekTitle,
  type DailyTotals,
  type EntryRow,
  type Scope,
  type WeekLock,
} from "../lib/reviewEntries";

const MONO = "ui-monospace, 'SF Mono', Menlo, Consolas, 'Liberation Mono', monospace";

/** The initials of a name, for the small avatar beside an owner. */
function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter((part) => part !== "")
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
}

/** A holiday's day drawn behind the bars: a tinted band, a dashed line and its name above. */
function HolidayBands({ holidays, days }: { holidays: DailyTotals["holidays"]; days: string[] }) {
  const theme = useTheme();
  const scale = useXScale<"band">();
  const { top, height } = useDrawingArea();
  const band = scale.bandwidth();
  return (
    <g data-testid="holiday-marks">
      {holidays
        .filter((h) => days.includes(h.date))
        .map((h) => {
          const x = scale(h.date);
          if (x === undefined) return null;
          return (
            <g key={h.date}>
              <rect
                x={x}
                y={top}
                width={band}
                height={height}
                fill={theme.palette.secondary.light}
                fillOpacity={0.7}
              />
              <line
                x1={x + band / 2}
                x2={x + band / 2}
                y1={top}
                y2={top + height}
                stroke={theme.palette.secondary.main}
                strokeDasharray="3 3"
              />
              <text
                x={x + band / 2}
                y={top - 6}
                textAnchor="middle"
                fontSize={11}
                fontWeight={600}
                fill={theme.palette.secondary.dark}
              >
                {h.name}
              </text>
            </g>
          );
        })}
    </g>
  );
}

/** Hours per day for the last four weeks, with the public holidays marked. */
function HoursChart({
  data,
  from,
  to,
  everyone,
}: {
  data: DailyTotals;
  from: string;
  to: string;
  everyone: boolean;
}) {
  const theme = useTheme();
  const days = useMemo(
    () => Array.from({ length: CHART_DAYS }, (_, i) => addDays(from, i)),
    [from],
  );
  const hoursOn = useMemo(() => {
    const byDay = new Map<string, number>();
    for (const d of data.content) byDay.set(d.date, (byDay.get(d.date) ?? 0) + d.totalHours);
    return byDay;
  }, [data.content]);
  const holidayOn = useMemo(
    () => new Map(data.holidays.map((h) => [h.date, h.name])),
    [data.holidays],
  );

  const spoken = [...new Set([...hoursOn.keys(), ...holidayOn.keys()])]
    .sort()
    .map((d) => {
      const hours = hoursOn.get(d);
      const holiday = holidayOn.get(d);
      return [
        shortDay(d),
        [
          hours === undefined ? null : hoursText(hours),
          holiday === undefined ? null : `public holiday (${holiday})`,
        ]
          .filter((part) => part !== null)
          .join(", "),
      ].join(": ");
    })
    .join("; ");
  const label = `Bar chart of ${everyone ? "everyone's " : ""}total hours per day, ${rangeLabel(from, to)}. ${
    spoken === "" ? "No hours recorded." : spoken + "."
  }`;

  return (
    <Box role="img" aria-label={`Hours per day. ${label}`} sx={{ width: "100%", height: 230 }}>
      <BarChart
        height={230}
        hideLegend
        grid={{ horizontal: true }}
        dataset={days.map((day) => ({ day, hours: hoursOn.get(day) ?? 0 }))}
        xAxis={[
          {
            scaleType: "band",
            dataKey: "day",
            tickInterval: (_value: unknown, index: number) =>
              index % 7 === 0 || index === CHART_DAYS - 1,
            valueFormatter: (value: string) => shortDay(value),
            tickLabelStyle: { fontSize: 11, fill: theme.palette.text.secondary },
            categoryGapRatio: 0.38,
            disableLine: true,
            disableTicks: true,
          },
        ]}
        yAxis={[
          {
            min: 0,
            width: 36,
            tickNumber: 6,
            disableLine: true,
            disableTicks: true,
            tickLabelStyle: { fontSize: 11, fill: theme.palette.text.secondary, fontFamily: MONO },
          },
        ]}
        borderRadius={2}
        sx={{ "& .MuiChartsGrid-line": { stroke: theme.palette.divider } }}
        series={[
          {
            dataKey: "hours",
            label: "Total hours",
            color: theme.palette.primary.main,
            valueFormatter: (value: number | null) => (value === null ? "" : hoursText(value)),
          },
        ]}
        margin={{ top: 24, right: 8, bottom: 8, left: 0 }}
      >
        <HolidayBands holidays={data.holidays} days={days} />
      </BarChart>
    </Box>
  );
}

function ChartLegend({
  swatch,
  label,
  dashed,
}: {
  swatch: string;
  label: string;
  dashed?: boolean;
}) {
  return (
    <Box component="span" sx={{ display: "inline-flex", alignItems: "center", gap: 0.75 }}>
      <Box
        component="span"
        aria-hidden="true"
        sx={{
          width: 12,
          height: 12,
          borderRadius: "3px",
          display: "inline-block",
          bgcolor: swatch,
          border: dashed ? "1px dashed" : 0,
          borderColor: "secondary.main",
        }}
      />
      {label}
    </Box>
  );
}

/** A card's heading row: its title, a quiet line beside it and, optionally, a legend at the right. */
function CardHeading({
  id,
  title,
  sub,
  children,
}: {
  id: string;
  title: string;
  sub: string;
  children?: React.ReactNode;
}) {
  return (
    <Box
      sx={{
        display: "flex",
        alignItems: "center",
        flexWrap: "wrap",
        gap: { xs: "4px 12px", md: 1.5 },
        mb: 1.5,
      }}
    >
      <Typography id={id} component="h2" sx={{ fontSize: 16, fontWeight: 600 }}>
        {title}
      </Typography>
      <Typography component="span" sx={{ color: "text.secondary", fontSize: 12 }}>
        {sub}
      </Typography>
      {children}
    </Box>
  );
}

function EntriesGrid({
  rows,
  everyone,
  wide,
  total,
  page,
  pageSize,
  loading,
  onPaging,
  empty,
}: {
  rows: EntryRow[];
  everyone: boolean;
  wide: boolean;
  total: number;
  page: number;
  pageSize: number;
  loading: boolean;
  onPaging: (page: number, pageSize: number) => void;
  /** Shown inside the grid when there are no entries: the shared empty frame. */
  empty?: React.ReactNode;
}) {
  const columns = useMemo<GridColDef<EntryRow>[]>(
    () => [
      {
        field: "date",
        headerName: "Date",
        width: wide ? 141 : 96,
        valueFormatter: (value: string) => (wide ? fullDay(value) : dayWithWeekday(value)),
        cellClassName: "mono",
      },
      ...(everyone
        ? [
            {
              field: "ownerName",
              headerName: "Owner",
              width: wide ? 220 : 140,
              renderCell: (params: { value?: string }) => (
                <Box
                  component="span"
                  sx={{ display: "flex", alignItems: "center", gap: 1, height: "100%" }}
                >
                  <Box
                    component="span"
                    aria-hidden="true"
                    sx={{
                      width: 24,
                      height: 24,
                      borderRadius: "50%",
                      bgcolor: "secondary.light",
                      color: "secondary.main",
                      display: "grid",
                      placeItems: "center",
                      fontSize: 10,
                      fontWeight: 600,
                      flex: "none",
                    }}
                  >
                    {initials(params.value ?? "")}
                  </Box>
                  {params.value}
                </Box>
              ),
            } satisfies GridColDef<EntryRow>,
          ]
        : []),
      {
        field: "hours",
        headerName: "Hours",
        type: "number",
        width: wide ? 74 : 80,
        valueFormatter: (value: number) => value.toFixed(2),
        cellClassName: "mono hours",
      },
      {
        field: "note",
        headerName: "Note",
        flex: 1,
        minWidth: 140,
        renderCell: (params: { value?: string | null }) =>
          params.value ? (
            <Box
              component="span"
              title={params.value}
              sx={{ overflow: "hidden", textOverflow: "ellipsis" }}
            >
              {params.value}
            </Box>
          ) : (
            <Box component="span" sx={{ color: "text.secondary", fontStyle: "italic" }}>
              No note
            </Box>
          ),
      },
    ],
    [everyone, wide],
  );
  return (
    <DataGrid
      rows={rows}
      columns={columns}
      aria-label={everyone ? "Everyone’s entries" : "Your entries"}
      autoHeight
      disableVirtualization
      disableColumnMenu
      disableRowSelectionOnClick
      columnHeaderHeight={empty ? 0 : 40}
      hideFooter={empty !== undefined}
      rowHeight={wide ? 40 : 48}
      sortingOrder={["asc", "desc"]}
      initialState={{ sorting: { sortModel: [{ field: "date", sort: "desc" }] } }}
      paginationMode="server"
      rowCount={total}
      paginationModel={{ page, pageSize }}
      pageSizeOptions={[10, 25, 50, 100]}
      onPaginationModelChange={(model) => {
        onPaging(model.page, model.pageSize);
      }}
      loading={loading}
      slots={{ noRowsOverlay: () => empty }}
      sx={{
        "& .MuiDataGrid-overlayWrapper": { height: empty ? "auto" : undefined },
        "& .MuiDataGrid-overlay": { position: empty ? "static" : undefined },
        border: 0,
        borderRadius: 0,
        fontSize: wide ? 14 : 13,
        "& .MuiDataGrid-columnHeaders": {
          borderColor: "divider",
          display: empty === undefined ? undefined : "none",
        },
        "& .MuiDataGrid-columnHeader": { borderRadius: 1 },
        "& .MuiDataGrid-columnHeaderTitle": {
          fontSize: 12,
          fontWeight: 600,
          color: "text.secondary",
        },
        "& .MuiDataGrid-cell": { borderColor: "divider", alignItems: "center", display: "flex" },
        "& .mono": { fontFamily: MONO, fontSize: 13 },
        "& .hours::after": { content: '"\\00a0h"' },
        "& .MuiDataGrid-columnHeader--sorted .MuiDataGrid-columnHeaderTitle": {
          color: "text.primary",
        },
        "& .MuiDataGrid-iconButtonContainer .MuiSvgIcon-root": { color: "primary.main" },
        "& .MuiDataGrid-footerContainer": { borderColor: "divider", fontSize: 12 },
        "& .MuiTablePagination-root": { fontSize: 12, color: "text.secondary" },
      }}
    />
  );
}

/** Admin only: the Everyone's entries switch, and the lock-a-week control with its confirmation. */
function AdminBar({
  everyone,
  onEveryone,
  adminName,
  onLocked,
}: {
  everyone: boolean;
  onEveryone: (on: boolean) => void;
  adminName: string;
  onLocked: (lock: WeekLock) => void;
}) {
  const today = todayLocal();
  const [date, setDate] = useState(today);
  const [asking, setAsking] = useState(false);
  const [refused, setRefused] = useState<string | null>(null);
  const lock = useMutation({
    mutationFn: lockWeek,
    onSuccess: (done) => {
      setAsking(false);
      setRefused(null);
      onLocked(done);
    },
    onError: (error) => {
      setAsking(false);
      setRefused(error.message);
    },
  });
  const week = date === "" ? null : weekTitle(date);
  return (
    <>
      {refused !== null && (
        <Alert
          severity="error"
          onClose={() => {
            setRefused(null);
          }}
          closeText="Dismiss"
        >
          {refused}
        </Alert>
      )}
      <Card
        component="section"
        aria-label="Admin controls"
        variant="outlined"
        sx={{
          display: "flex",
          flexDirection: { xs: "column", md: "row" },
          alignItems: { xs: "stretch", md: "center" },
          gap: { xs: 2, md: 3 },
          px: 2,
          py: 1.5,
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
          <Switch
            sx={{
              width: 40,
              height: 24,
              p: 0,
              "& .MuiSwitch-switchBase": {
                p: "3px",
                "&.Mui-checked": { transform: "translateX(16px)", color: "common.white" },
                "&.Mui-checked + .MuiSwitch-track": { bgcolor: "primary.main", opacity: 1 },
              },
              "& .MuiSwitch-input": { left: 0, width: 40 },
              "& .Mui-checked .MuiSwitch-input": { left: "-16px" },
              "& .MuiSwitch-thumb": { width: 18, height: 18, boxShadow: 1, color: "common.white" },
              "& .MuiSwitch-track": { borderRadius: "999px", bgcolor: "grey.400", opacity: 1 },
            }}
            checked={everyone}
            onChange={(_, on) => {
              onEveryone(on);
            }}
            slotProps={{
              input: { "aria-label": "Everyone's entries", "aria-describedby": "everyone-help" },
            }}
          />
          <Box component="span" aria-hidden="true">
            <Typography component="span" sx={{ fontWeight: 600 }}>
              Everyone’s entries
            </Typography>
            <br />
            <Typography
              id="everyone-help"
              component="span"
              sx={{ fontSize: 12, color: "text.secondary" }}
            >
              Show all users’ entries and sum the chart
            </Typography>
          </Box>
        </Box>
        <Box
          aria-hidden="true"
          sx={{
            display: { xs: "none", md: "block" },
            width: "1px",
            alignSelf: "stretch",
            bgcolor: "divider",
          }}
        />
        <Box
          sx={{
            display: "flex",
            flexDirection: { xs: "column", md: "row" },
            alignItems: { xs: "stretch", md: "flex-end" },
            gap: 1.5,
            ml: { md: "auto" },
          }}
        >
          <Box sx={{ display: "flex", flexDirection: "column", gap: "2px" }}>
            <FormLabel
              htmlFor="lock-date"
              sx={{ fontSize: 12, fontWeight: 600, color: "text.secondary" }}
            >
              Lock a week
            </FormLabel>
            <OutlinedInput
              id="lock-date"
              type="date"
              size="small"
              value={date}
              onChange={(e) => {
                setDate(e.target.value);
              }}
              inputProps={{ max: today, "aria-describedby": "lock-week-help" }}
              sx={{ height: 36, width: { xs: "100%", md: 160 }, "& input": { borderRadius: 1 } }}
            />
          </Box>
          <Typography
            id="lock-week-help"
            sx={{ fontSize: 12, color: "text.secondary", mb: { md: "10px" } }}
          >
            {date === "" ? "Pick a date in the week" : `Week ${weekRange(date)}`}
          </Typography>
          <Button
            variant="outlined"
            color="error"
            disabled={week === null}
            startIcon={<AreaIcon name="lock" size={18} />}
            onClick={() => {
              setAsking(true);
            }}
            sx={{ height: { xs: 48, md: 36 } }}
          >
            Lock week
          </Button>
        </Box>
      </Card>
      <Dialog
        open={asking}
        onClose={() => {
          setAsking(false);
        }}
        aria-labelledby="lock-title"
        slotProps={{ paper: { sx: { width: 480, maxWidth: "calc(100% - 32px)" } } }}
      >
        <DialogTitle id="lock-title" sx={{ fontSize: 20, fontWeight: 600 }}>
          {`Lock the week of ${week ?? ""}?`}
        </DialogTitle>
        <DialogContent>
          <Box
            sx={{
              display: "flex",
              gap: 1.5,
              alignItems: "center",
              mb: 2,
              p: 1.5,
              border: 1,
              borderColor: "divider",
              borderRadius: 1,
              bgcolor: "background.default",
              color: "primary.main",
            }}
          >
            <AreaIcon name="calendar" />
            <Box>
              <Typography sx={{ fontWeight: 600 }}>{date === "" ? "" : weekRange(date)}</Typography>
              <Typography sx={{ fontSize: 12, color: "text.secondary" }}>
                Locked by you, {adminName}
              </Typography>
            </Box>
          </Box>
          <Typography>
            No one will be able to add or change an entry dated in this week. A lock is final and
            can’t be undone.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button
            variant="outlined"
            onClick={() => {
              setAsking(false);
            }}
          >
            Cancel
          </Button>
          <Button
            variant="contained"
            color="error"
            disabled={lock.isPending}
            startIcon={<AreaIcon name="lock" size={18} />}
            onClick={() => {
              lock.mutate(date);
            }}
          >
            Lock week
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}

/** One more try after a failure, none after a refusal: the page shows its error frame quickly. */
function retryOnce(failures: number, error: unknown): boolean {
  return retryUnlessRefused(failures, error) && failures < 1;
}

function Review() {
  const theme = useTheme();
  const wide = useMediaQuery(theme.breakpoints.up("md"));
  const [everyoneOn, setEveryone] = useState(false);
  const [paging, setPaging] = useState({ page: 0, pageSize: 100 });
  const [locked, setLocked] = useState<WeekLock | null>(null);

  const signIn = useSignIn();
  const me = useQuery({ queryKey: ["me"], queryFn: fetchMe, retry: false });
  const isAdmin = me.data?.roles.includes("Admin") ?? false;
  const everyone = isAdmin && everyoneOn;
  const scope: Scope = everyone ? "all" : "own";

  const to = todayLocal();
  const from = addDays(to, 1 - CHART_DAYS);
  const entries = useQuery({
    queryKey: ["entries", scope, paging.page, paging.pageSize],
    queryFn: () => fetchEntries(scope, paging.page, paging.pageSize),
    placeholderData: keepPreviousData,
    retry: retryOnce,
    retryDelay: 300,
  });
  const totals = useQuery({
    queryKey: ["daily-totals", scope, from, to],
    queryFn: () => fetchDailyTotals(scope, from, to),
    placeholderData: keepPreviousData,
    retry: retryOnce,
    retryDelay: 300,
  });

  const failed = entries.error ?? totals.error;
  const adminBar = isAdmin && me.data !== undefined && (
    <AdminBar
      everyone={everyoneOn}
      onEveryone={(on) => {
        setEveryone(on);
        setPaging((p) => ({ ...p, page: 0 }));
      }}
      adminName={me.data.name}
      onLocked={setLocked}
    />
  );

  let body;
  if (failed instanceof ApiError && failed.status === 401 && !signIn.isSignedIn) {
    body = <RequireSignIn>{null}</RequireSignIn>;
  } else if (failed !== null) {
    body = (
      <ErrorState
        message="We couldn't load your entries. Check your connection and try again."
        requestId={failed instanceof ApiError ? failed.requestId : undefined}
        onRetry={() => {
          void entries.refetch();
          void totals.refetch();
        }}
      />
    );
  } else if (entries.data === undefined || totals.data === undefined) {
    body = <LoadingState label="Loading your entries" />;
  } else {
    const holidayLegend = totals.data.holidaysAvailable;
    const none = entries.data.totalElements === 0;
    const standalone = none && me.data === undefined;
    const emptyFrame = (
      <EmptyState
        title="No entries yet"
        message="Record the hours you worked on a date and they’ll appear here, newest first, with a chart of your hours per day."
        action={
          <Button
            component={RouterLink}
            to="/record-time-entry"
            variant="contained"
            startIcon={<AreaIcon name="plus" />}
          >
            Record entry
          </Button>
        }
      />
    );
    body = standalone ? (
      emptyFrame
    ) : (
      <>
        {!none && (
          <Card
            component="section"
            variant="outlined"
            aria-labelledby="chart-title"
            sx={{ p: { xs: 1.5, md: 2 } }}
          >
            <CardHeading
              id="chart-title"
              title={everyone ? "Hours per day — everyone" : "Hours per day"}
              sub={rangeLabel(from, to)}
            >
              <Box
                sx={{
                  ml: { md: "auto" },
                  width: { xs: "100%", md: "auto" },
                  display: "flex",
                  gap: { xs: 1.5, md: 2 },
                  fontSize: 12,
                  color: "text.secondary",
                }}
              >
                <ChartLegend swatch={theme.palette.primary.main} label="Total hours" />
                {holidayLegend && (
                  <ChartLegend
                    swatch={theme.palette.secondary.light}
                    label={`Public holiday (${totals.data.country})`}
                    dashed
                  />
                )}
              </Box>
            </CardHeading>
            {!holidayLegend && (
              <Alert severity="info" role="status" sx={{ mb: 1.5 }}>
                <b>Public holidays aren’t marked right now.</b> We couldn’t reach the holidays
                service; your daily totals are up to date.
              </Alert>
            )}
            <HoursChart data={totals.data} from={from} to={to} everyone={everyone} />
          </Card>
        )}
        <Card
          component="section"
          variant="outlined"
          aria-label={none ? (everyone ? "Everyone’s entries" : "Your entries") : undefined}
          aria-labelledby={none ? undefined : "entries-title"}
          sx={{ overflow: "hidden" }}
        >
          {!none && (
            <Box sx={{ px: { xs: 1.5, md: 2 }, pt: { xs: 1.5, md: 2 } }}>
              <CardHeading
                id="entries-title"
                title={everyone ? "Everyone’s entries" : "Your entries"}
                sub={
                  wide
                    ? "Newest first · select a column heading to sort"
                    : "Newest first · tap a heading to sort"
                }
              />
            </Box>
          )}
          <EntriesGrid
            rows={entries.data.content}
            everyone={everyone}
            wide={wide}
            total={entries.data.totalElements}
            page={paging.page}
            pageSize={paging.pageSize}
            loading={entries.isFetching}
            empty={none ? emptyFrame : undefined}
            onPaging={(page, pageSize) => {
              setPaging({ page, pageSize });
            }}
          />
        </Card>
      </>
    );
  }

  return (
    <>
      <PageHeader
        title="Review entries"
        description={
          everyone
            ? "Everyone’s time entries, newest first, and hours per day."
            : "Your time entries, newest first, and your hours per day."
        }
        action={
          <Button
            component={RouterLink}
            to="/record-time-entry"
            variant="contained"
            startIcon={<AreaIcon name="plus" />}
          >
            Record entry
          </Button>
        }
      />
      <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
        {locked !== null && (
          <Alert
            severity="success"
            role="status"
            closeText="Dismiss"
            onClose={() => {
              setLocked(null);
            }}
          >
            <b>Week of {weekTitle(locked.weekStart)} locked.</b> Locked by{" "}
            {me.data?.name ?? locked.lockedBy} on {stamp(locked.lockedAt)}. Entries in this week can
            no longer be added or changed.
          </Alert>
        )}
        {adminBar}
        {body}
      </Box>
    </>
  );
}

/**
 * Review entries: the signed-in user's entries and hours per day; for an Admin, everyone's, and
 * locking a week. The page asks the API for its data and shows a sign-in prompt when the API
 * answers 401, so a visitor who is not signed in is asked to, never shown another user's data.
 */
export function ReviewEntriesPage() {
  return <Review />;
}
