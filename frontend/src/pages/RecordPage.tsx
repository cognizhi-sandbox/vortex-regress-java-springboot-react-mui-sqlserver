import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import CircularProgress from "@mui/material/CircularProgress";
import InputAdornment from "@mui/material/InputAdornment";
import Link from "@mui/material/Link";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { Link as RouterLink } from "react-router";

import { AlertIcon, ArrowIcon, RetryIcon } from "../components/icons";
import { PageHeader } from "../components/PageHeader";
import { fetchMe } from "../lib/api";
import {
  entryResolver,
  NOTE_MAX,
  saveEntry,
  longDate,
  today,
  type EntryForm,
  type SavedEntry,
} from "../lib/timeEntry";

const RULES = [
  {
    title: "Hours per entry",
    text: "More than 0 and at most 24. Several entries on the same day are fine.",
  },
  {
    title: "Today or earlier",
    text: "Future dates can't be recorded, and nor can dates in a locked week.",
  },
  {
    title: "Short notes",
    text: "Up to 500 characters. Extra spaces are tidied when it's saved.",
  },
];

const FIELD_SX = {
  "& .MuiInputLabel-root": { fontSize: 12, fontWeight: 600, color: "text.primary" },
  "& .MuiFormHelperText-root": { mx: 0, fontSize: 12 },
};
const FIELDS: ("date" | "hours" | "note")[] = ["date", "hours", "note"];
const SUMMARY = {
  date: "Date is in the future",
  hours: "Hours must be more than 0 and at most 24",
  note: "Note is over 500 characters",
} as const;

/** Record a time entry: date, hours and a note, with the server's rules checked in the browser too. */
export function RecordPage() {
  const me = useQuery({ queryKey: ["me"], queryFn: fetchMe });
  const form = useForm<EntryForm>({
    resolver: entryResolver,
    defaultValues: { date: today(), hours: "", note: "" },
  });
  const { register, handleSubmit, reset, control, formState } = form;
  const [saved, setSaved] = useState<SavedEntry | null>(null);
  const mutation = useMutation({
    mutationFn: saveEntry,
    onSuccess: (entry) => {
      setSaved(entry);
      reset({ date: today(), hours: "", note: "" });
    },
  });
  const submit = handleSubmit((values) => {
    setSaved(null);
    mutation.mutate(values);
  });
  const errors = formState.errors;
  const failed = FIELDS.filter((f) => errors[f] !== undefined);
  const noteLength = useWatch({ control, name: "note" }).length;
  const saveFailed = mutation.isError && !saved;

  return (
    <>
      <PageHeader
        title="Record a time entry"
        description="Log the hours you worked on a date, with a short note."
        action={
          <Button variant="outlined" color="inherit" component={RouterLink} to="/review">
            Review entries
          </Button>
        }
      />
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", md: "minmax(0, 1fr) 320px" },
          gap: { xs: 2, md: 3 },
          alignItems: "start",
        }}
      >
        <Box>
          {failed.length > 0 && (
            <Alert
              severity="error"
              icon={<AlertIcon />}
              sx={{ mb: 2, bgcolor: "error.light", color: "error.dark" }}
            >
              <b>
                Fix {failed.length === 1 ? "1 thing" : `${String(failed.length)} things`} before
                saving
              </b>
              <ul style={{ margin: "4px 0 0", paddingLeft: 18 }}>
                {failed.map((f) => (
                  <li key={f}>
                    <Link href={`#${f}`} color="inherit">
                      {SUMMARY[f]}
                    </Link>
                  </li>
                ))}
              </ul>
            </Alert>
          )}
          {saved && (
            <Alert
              severity="success"
              role="status"
              sx={{ mb: 2, bgcolor: "success.light", color: "success.dark" }}
              action={
                <Button color="inherit" component={RouterLink} to="/review" endIcon={<ArrowIcon />}>
                  Review entries
                </Button>
              }
            >
              <b>Entry saved</b>
              <Typography sx={{ fontSize: 14 }}>
                {saved.hours} h on {longDate(saved.entryDate)} is in your entries. The form is ready
                for your next one.
              </Typography>
            </Alert>
          )}
          {saveFailed && (
            <Alert
              severity="error"
              icon={<AlertIcon />}
              sx={{ mb: 2, bgcolor: "error.light", color: "error.dark" }}
              action={
                <Button color="inherit" startIcon={<RetryIcon />} onClick={() => void submit()}>
                  Try again
                </Button>
              }
            >
              <b>Your entry wasn't saved</b>
              <Typography sx={{ fontSize: 14 }}>
                Something went wrong on our side, so nothing was stored. Your details are still in
                the form — try again in a moment.
              </Typography>
            </Alert>
          )}
          <Card
            variant="outlined"
            component="form"
            noValidate
            onSubmit={(e) => void submit(e)}
            sx={{ p: 0 }}
          >
            <Box sx={{ px: 3, py: 2, borderBottom: 1, borderColor: "divider" }}>
              <Typography variant="h2" sx={{ fontSize: 16 }}>
                New entry
              </Typography>
              <Typography sx={{ color: "text.secondary", fontSize: 13 }}>
                Signed in as {me.data?.name ?? "you"} — the entry is saved to your own entries.
              </Typography>
            </Box>
            <Box
              sx={{
                p: 3,
                display: "grid",
                gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" },
                gap: 2.5,
              }}
            >
              <TextField
                id="date"
                label="Date"
                type="date"
                {...register("date")}
                sx={FIELD_SX}
                slotProps={{
                  inputLabel: { shrink: true },
                  htmlInput: { max: today() },
                }}
                error={errors.date !== undefined}
                helperText={errors.date?.message ?? "Today or earlier, and not in a locked week."}
              />
              <TextField
                id="hours"
                label="Hours"
                placeholder="e.g. 7.5"
                {...register("hours")}
                sx={FIELD_SX}
                slotProps={{
                  htmlInput: { inputMode: "decimal" },
                  input: { endAdornment: <InputAdornment position="end">h</InputAdornment> },
                  inputLabel: { shrink: true },
                }}
                error={errors.hours !== undefined}
                helperText={
                  errors.hours?.message ?? "More than 0 and at most 24. Decimals are fine."
                }
              />
              <TextField
                id="note"
                label="Note"
                placeholder="What did you work on?"
                multiline
                minRows={4}
                {...register("note")}
                sx={{ ...FIELD_SX, gridColumn: { md: "1 / -1" } }}
                slotProps={{ inputLabel: { shrink: true } }}
                error={errors.note !== undefined}
                helperText={
                  <Box component="span" sx={{ display: "flex", justifyContent: "space-between" }}>
                    <span>
                      {errors.note?.message ?? "Extra spaces are tidied when it's saved."}
                    </span>
                    <span>
                      {noteLength} / {NOTE_MAX}
                    </span>
                  </Box>
                }
              />
            </Box>
            <Box
              sx={{
                px: 3,
                py: 2,
                borderTop: 1,
                borderColor: "divider",
                display: "flex",
                alignItems: "center",
                gap: 2,
                flexWrap: "wrap",
              }}
            >
              <Typography sx={{ color: "text.secondary", fontSize: 13, flex: 1 }}>
                Saved entries can't be edited or deleted.
              </Typography>
              <Button
                type="submit"
                variant="contained"
                disabled={mutation.isPending}
                startIcon={
                  mutation.isPending ? <CircularProgress size={16} color="inherit" /> : undefined
                }
              >
                Save
              </Button>
            </Box>
          </Card>
        </Box>
        <Card variant="outlined" component="aside" sx={{ p: 2.5 }}>
          <Typography variant="h3" sx={{ fontSize: 14, mb: 1.5 }}>
            Before you save
          </Typography>
          {RULES.map((r, i) => (
            <Box key={r.title} sx={{ display: "flex", gap: 1.5, mb: 1.5 }}>
              <Box
                aria-hidden="true"
                sx={{
                  width: 24,
                  height: 24,
                  borderRadius: "50%",
                  bgcolor: "primary.light",
                  color: "text.secondary",
                  display: "grid",
                  placeItems: "center",
                  fontWeight: 600,
                  fontSize: 12,
                  flex: "none",
                }}
              >
                {i + 1}
              </Box>
              <Box>
                <Typography sx={{ fontWeight: 700, fontSize: 14 }}>{r.title}</Typography>
                <Typography sx={{ color: "text.secondary", fontSize: 13, lineHeight: 1.45 }}>
                  {r.text}
                </Typography>
              </Box>
            </Box>
          ))}
        </Card>
      </Box>
    </>
  );
}
