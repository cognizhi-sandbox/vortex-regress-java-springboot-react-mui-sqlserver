import Alert from "@mui/material/Alert";
import AlertTitle from "@mui/material/AlertTitle";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import FormLabel from "@mui/material/FormLabel";
import InputAdornment from "@mui/material/InputAdornment";
import Link from "@mui/material/Link";
import OutlinedInput from "@mui/material/OutlinedInput";
import Typography from "@mui/material/Typography";
import { useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { useForm, useWatch, type Resolver } from "react-hook-form";
import { Link as RouterLink, useNavigate } from "react-router";
import { z } from "zod";

import { RequireSignIn } from "../auth/RequireSignIn";
import { AreaIcon } from "../components/AreaIcon";
import { PageHeader } from "../components/PageHeader";
import { ApiError } from "../lib/api";
import { createTimeEntry, tidyNote, type EntryValues } from "../lib/timeEntries";

const NOTE_MAX = 500;

/** Today in the browser's own calendar, as yyyy-MM-dd. */
function todayLocal(): string {
  const d = new Date();
  return `${String(d.getFullYear())}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

type Field = keyof EntryValues;
const FIELDS: Field[] = ["date", "hours", "note"];

/** The same rules the server applies (time/EntryRequest.java), checked before anything is sent. */
function entrySchema(today: string) {
  return z.object({
    date: z
      .string()
      .min(1, "Enter the date you worked.")
      .refine((d) => d <= today, "Date can't be in the future. Pick today or an earlier day."),
    hours: z
      .string()
      .trim()
      .regex(/^\d{1,2}(\.\d{1,2})?$/, "Enter hours as a number with up to two decimals, e.g. 7.25.")
      .refine((h) => Number(h) > 0, "Hours must be more than 0.")
      .refine((h) => Number(h) <= 24, "Hours must be 24 or less."),
    note: z
      .string()
      .refine((n) => tidyNote(n).length <= NOTE_MAX, "Note must be 500 characters or fewer."),
  });
}

const resolver: Resolver<EntryValues> = (values) => {
  const parsed = entrySchema(todayLocal()).safeParse(values);
  if (parsed.success) return { values: parsed.data, errors: {} };
  const errors: Record<string, { type: string; message: string }> = {};
  for (const issue of parsed.error.issues) {
    const field = String(issue.path[0]);
    errors[field] ??= { type: issue.code, message: issue.message };
  }
  return { values: {}, errors };
};

/** The list item at the top: the field's name and what is wrong, shorter than the line below it. */
const SUMMARY: Record<Field, { label: string; id: string }> = {
  date: { label: "Date", id: "f-date" },
  hours: { label: "Hours", id: "f-hours" },
  note: { label: "Note", id: "f-note" },
};

function shortOf(message: string, field: Field): string {
  const label = SUMMARY[field].label;
  const rest = message.split(". ")[0]?.replace(/\.$/, "") ?? message;
  if (rest.startsWith(label)) return rest.slice(label.length);
  return ` ${rest.charAt(0).toLowerCase()}${rest.slice(1)}`;
}

function newKey(): string {
  return typeof crypto.randomUUID === "function"
    ? crypto.randomUUID()
    : `k-${String(Date.now())}-${String(Math.random()).slice(2)}`;
}

/** Monday 7 December to Sunday 13 December 2026: the week an entry date falls in. */
function weekOf(date: string): string {
  const d = new Date(`${date}T00:00:00`);
  if (Number.isNaN(d.getTime())) return "that week";
  const monday = new Date(d);
  monday.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);
  const day = (x: Date) =>
    x.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" });
  return `${day(monday)} to ${day(sunday)} ${String(sunday.getFullYear())}`;
}

const labelSx = { fontSize: "0.75rem", fontWeight: 600, color: "text.primary" } as const;

const visuallyHidden = {
  position: "absolute",
  width: 1,
  height: 1,
  overflow: "hidden",
  clip: "rect(0 0 0 0)",
} as const;

const inputSx = {
  height: 40,
  bgcolor: "background.paper",
  fontSize: "0.875rem",
  "& .MuiOutlinedInput-notchedOutline": { borderColor: "#C3CAD4" },
  "&:hover .MuiOutlinedInput-notchedOutline": { borderColor: "text.secondary" },
  "&.Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: "primary.main" },
  "&.Mui-error .MuiOutlinedInput-notchedOutline": { borderColor: "error.main" },
  "&.MuiInputBase-multiline": { height: "auto", py: 1.25, px: 1.5 },
  "& .MuiOutlinedInput-input": { px: 1.5 },
} as const;

function Help({
  id,
  hint,
  error,
  extra,
}: {
  id: string;
  hint: string;
  error: string | undefined;
  extra?: string;
}) {
  return (
    <Box
      id={id}
      sx={{
        display: "flex",
        gap: 1.5,
        fontSize: "0.75rem",
        color: error ? "error.dark" : "text.secondary",
      }}
    >
      {error ? (
        <Box sx={{ display: "flex", alignItems: "center", gap: 0.75 }}>
          <AreaIcon name="alert" size={14} />
          <span>{error}</span>
        </Box>
      ) : (
        <span>{hint}</span>
      )}
      {extra !== undefined && (
        <Box
          component="span"
          sx={{ ml: "auto", fontFamily: "ui-monospace, Menlo, Consolas, monospace" }}
        >
          {extra}
        </Box>
      )}
    </Box>
  );
}

function Form() {
  const navigate = useNavigate();
  const [key, setKey] = useState(newKey);
  const [attempted, setAttempted] = useState(false);
  const {
    register,
    handleSubmit,
    getValues,
    control,
    formState: { errors },
  } = useForm<EntryValues>({
    resolver,
    defaultValues: { date: todayLocal(), hours: "", note: "" },
  });
  const save = useMutation({
    mutationFn: (values: EntryValues) => createTimeEntry(values, key),
    onSuccess: () => {
      setKey(newKey());
      void navigate("/review-entries");
    },
  });
  const refused = save.error instanceof ApiError ? save.error : null;
  const locked = refused?.status === 422 && refused.title === "Week locked";
  const noteLength = tidyNote(useWatch({ control, name: "note" })).length;
  const invalid = FIELDS.filter((f) => errors[f]);
  const showSummary = attempted && invalid.length > 0;
  const message = (f: Field): string | undefined =>
    errors[f]?.message ??
    (f === "date" && locked
      ? `This date is in a locked week (${weekOf(getValues("date"))}). Pick a date in an open week.`
      : undefined);
  const dateText = message("date");

  return (
    <Box
      sx={{
        display: "grid",
        gridTemplateColumns: { xs: "minmax(0, 1fr)", md: "minmax(0, 1fr) 300px" },
        gap: 3,
        alignItems: "start",
      }}
    >
      <Card
        component="form"
        variant="outlined"
        noValidate
        aria-labelledby="entry-form-title"
        onSubmit={(e) => {
          setAttempted(true);
          save.reset();
          void handleSubmit((values) => save.mutate(values))(e);
        }}
        sx={{ p: 3, borderColor: "divider" }}
      >
        <Typography id="entry-form-title" component="h2" sx={visuallyHidden}>
          New entry
        </Typography>
        {showSummary && (
          <Alert
            severity="error"
            icon={<AreaIcon name="alert" />}
            sx={{ mb: 2.5, color: "error.dark", border: 1, borderColor: "#F3C7C3" }}
          >
            <AlertTitle>
              {`Fix ${String(invalid.length)} ${invalid.length === 1 ? "field" : "fields"} to save this entry`}
            </AlertTitle>
            <Box component="ul" sx={{ m: 0, pl: 2.25 }}>
              {invalid.map((f) => (
                <li key={f}>
                  <Link
                    href={`#${SUMMARY[f].id}`}
                    color="inherit"
                    underline="always"
                    sx={{ fontWeight: 600 }}
                  >
                    {SUMMARY[f].label}
                  </Link>
                  {shortOf(errors[f]?.message ?? "", f)}
                </li>
              ))}
            </Box>
          </Alert>
        )}
        {locked && (
          <Alert
            severity="error"
            icon={<AreaIcon name="lock" />}
            sx={{ mb: 2.5, color: "error.dark", border: 1, borderColor: "#F3C7C3" }}
          >
            <AlertTitle>This week is locked</AlertTitle>
            {`Entries dated ${weekOf(getValues("date"))} can't be added or changed. Your entry wasn't saved — change the date to an open week, or ask your Time entries Admin.`}
            {refused.requestId !== undefined && (
              <Box
                sx={{
                  mt: 0.75,
                  fontFamily: "ui-monospace, Menlo, Consolas, monospace",
                  fontSize: "0.75rem",
                  opacity: 0.85,
                }}
              >
                Reference: {refused.requestId}
              </Box>
            )}
          </Alert>
        )}
        {refused && !locked && (
          <Alert severity="error" sx={{ mb: 2.5 }}>
            <AlertTitle>Your entry wasn&apos;t saved</AlertTitle>
            {refused.message}
            {refused.requestId !== undefined && (
              <Box
                sx={{
                  mt: 0.75,
                  fontFamily: "ui-monospace, Menlo, Consolas, monospace",
                  fontSize: "0.75rem",
                }}
              >
                Reference: {refused.requestId}
              </Box>
            )}
          </Alert>
        )}
        {save.isError && !refused && (
          <Alert severity="error" sx={{ mb: 2.5 }}>
            Your entry wasn&apos;t saved. Check your connection and try again.
          </Alert>
        )}
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "minmax(0, 1fr)", sm: "1fr 1fr" },
            gap: "16px 24px",
          }}
        >
          <Box sx={{ display: "flex", flexDirection: "column", gap: 0.75, minWidth: 0 }}>
            <FormLabel htmlFor="f-date" error={Boolean(dateText)} sx={labelSx}>
              Date
            </FormLabel>
            <OutlinedInput
              id="f-date"
              type="date"
              error={Boolean(dateText)}
              sx={inputSx}
              inputProps={{
                max: todayLocal(),
                "aria-describedby": "h-date",
                "aria-invalid": dateText ? "true" : undefined,
              }}
              {...register("date")}
            />
            <Help id="h-date" hint="Today or earlier" error={dateText} />
          </Box>
          <Box sx={{ display: "flex", flexDirection: "column", gap: 0.75, minWidth: 0 }}>
            <FormLabel htmlFor="f-hours" error={Boolean(errors.hours)} sx={labelSx}>
              Hours
            </FormLabel>
            <OutlinedInput
              id="f-hours"
              error={Boolean(errors.hours)}
              sx={{
                ...inputSx,
                "& input": { fontFamily: "ui-monospace, Menlo, Consolas, monospace" },
              }}
              endAdornment={
                <InputAdornment position="end" sx={{ color: "text.secondary" }}>
                  h
                </InputAdornment>
              }
              inputProps={{
                inputMode: "decimal",
                "aria-describedby": "h-hours",
                "aria-invalid": errors.hours ? "true" : undefined,
              }}
              {...register("hours")}
            />
            <Help
              id="h-hours"
              hint="More than 0, up to 24 — two decimals at most, e.g. 7.25"
              error={errors.hours?.message}
            />
          </Box>
          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              gap: 0.75,
              minWidth: 0,
              gridColumn: "1 / -1",
            }}
          >
            <FormLabel htmlFor="f-note" error={Boolean(errors.note)} sx={labelSx}>
              Note{" "}
              <Box component="span" sx={{ fontWeight: 400, color: "text.secondary" }}>
                (optional)
              </Box>
            </FormLabel>
            <OutlinedInput
              id="f-note"
              multiline
              minRows={4}
              error={Boolean(errors.note)}
              sx={inputSx}
              inputProps={{
                "aria-describedby": "h-note",
                "aria-invalid": errors.note ? "true" : undefined,
              }}
              {...register("note")}
            />
            <Help
              id="h-note"
              hint="Extra spaces are tidied when it's saved"
              error={errors.note?.message}
              extra={`${noteLength.toLocaleString("en-GB")} / ${String(NOTE_MAX)}`}
            />
          </Box>
        </Box>
        <Box
          sx={{
            display: "flex",
            gap: 1,
            alignItems: "center",
            mt: 3,
            pt: 2,
            borderTop: 1,
            borderColor: "divider",
            flexWrap: "wrap",
          }}
        >
          <Typography sx={{ mr: "auto", fontSize: "0.75rem", color: "text.secondary" }}>
            Saved under your sign-in
          </Typography>
          <Button component={RouterLink} to="/" sx={{ color: "text.secondary" }}>
            Cancel
          </Button>
          <Button type="submit" variant="contained" loading={save.isPending}>
            Save
          </Button>
        </Box>
      </Card>
      <Card variant="outlined" component="aside" sx={{ p: 2, borderColor: "divider" }}>
        <Typography
          component="h3"
          sx={{
            fontSize: "0.75rem",
            fontWeight: 600,
            textTransform: "uppercase",
            letterSpacing: "0.06em",
            color: "text.secondary",
            mb: 1.5,
          }}
        >
          What counts as an entry
        </Typography>
        <Box component="ul" sx={{ m: 0, p: 0, listStyle: "none" }}>
          {[
            ["Date", "Any day up to today. Days in a locked week are closed."],
            ["Hours", "More than 0 and up to 24 per entry. Several entries on one day are fine."],
            ["Note", "Optional, up to 500 characters."],
          ].map(([name, text], i) => (
            <Box
              component="li"
              key={name}
              sx={{
                display: "flex",
                gap: 1.25,
                fontSize: "0.8125rem",
                color: "text.secondary",
                py: 1,
                pt: i === 0 ? 0 : 1,
                borderTop: i === 0 ? 0 : 1,
                borderColor: "divider",
              }}
            >
              <Box component="b" sx={{ color: "text.primary", fontWeight: 600, minWidth: 52 }}>
                {name}
              </Box>
              {text}
            </Box>
          ))}
        </Box>
      </Card>
    </Box>
  );
}

/** Record a time entry: the form behind sign-in, inside the shell. */
export function TimeEntryForm() {
  return (
    <>
      <PageHeader
        title="Record a time entry"
        description="Log the hours you worked on a date, with a short note."
        action={
          <Button
            component={RouterLink}
            to="/review-entries"
            variant="outlined"
            endIcon={<AreaIcon name="arrow" />}
          >
            View my entries
          </Button>
        }
      />
      <RequireSignIn>
        <Form />
      </RequireSignIn>
    </>
  );
}
