import Alert from "@mui/material/Alert";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import IconButton from "@mui/material/IconButton";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import TextField from "@mui/material/TextField";
import { useMutation } from "@tanstack/react-query";
import { useState } from "react";

import { lockWeek } from "../lib/entries";
import { isoDate, longDate, today } from "../lib/timeEntry";
import { CloseIcon } from "./icons";

/** The Monday and Sunday (ISO dates) of the week holding an ISO date. */
function weekOf(iso: string): { monday: string; sunday: string } | null {
  const [y = 0, m = 1, d = 1] = iso.split("-").map(Number);
  if (!y) return null;
  const day = new Date(y, m - 1, d);
  const offset = (day.getDay() + 6) % 7;
  return {
    monday: isoDate(new Date(y, m - 1, d - offset)),
    sunday: isoDate(new Date(y, m - 1, d - offset + 6)),
  };
}

/** An Admin picks any date and the whole Monday-to-Sunday week of it is locked. */
export function LockWeekDialog({
  open,
  onClose,
  onLocked,
}: {
  open: boolean;
  onClose: () => void;
  onLocked: (monday: string) => void;
}) {
  const [date, setDate] = useState(today());
  const week = weekOf(date);
  const lock = useMutation({
    mutationFn: lockWeek,
    onSuccess: (monday) => {
      onLocked(monday);
      onClose();
    },
  });
  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="xs" aria-labelledby="lock-title">
      <Box sx={{ display: "flex", alignItems: "flex-start", gap: 1.5, px: 3, pt: 3 }}>
        <Box
          aria-hidden="true"
          sx={{
            width: 40,
            height: 40,
            borderRadius: "50%",
            bgcolor: "action.selected",
            display: "grid",
            placeItems: "center",
            flexShrink: 0,
          }}
        >
          🔒
        </Box>
        <Box sx={{ flex: 1 }}>
          <Typography id="lock-title" variant="h2" sx={{ fontSize: 18 }}>
            Lock a week
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Pick any date and the whole week is locked.
          </Typography>
        </Box>
        <IconButton aria-label="Close" onClick={onClose} size="small">
          <CloseIcon fontSize="small" />
        </IconButton>
      </Box>
      <DialogContent>
        <TextField
          label="A date in the week"
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          fullWidth
          helperText="Weeks run Monday to Sunday."
          slotProps={{ inputLabel: { shrink: true } }}
        />
        {week && (
          <Box
            sx={{
              mt: 2,
              p: 1.5,
              border: 1,
              borderColor: "divider",
              borderRadius: 1,
              bgcolor: "background.default",
            }}
          >
            <Typography variant="caption" color="text.secondary" component="div">
              Week to lock
            </Typography>
            <Typography variant="body2" sx={{ fontFamily: "monospace" }}>
              {longDate(week.monday)} – {longDate(week.sunday)}
            </Typography>
          </Box>
        )}
        <Box component="ul" sx={{ mt: 2, mb: 0, pl: 2.5, color: "text.secondary", fontSize: 14 }}>
          <li>Nobody can add or change an entry dated in this week once it’s locked.</li>
          <li>Locking a week that’s already locked changes nothing.</li>
        </Box>
        {lock.isError && (
          <Alert severity="error" sx={{ mt: 2 }}>
            The week wasn't locked. Try again in a moment.
          </Alert>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} color="inherit">
          Cancel
        </Button>
        <Button
          variant="contained"
          disabled={lock.isPending || date === ""}
          onClick={() => lock.mutate(date)}
        >
          Lock week
        </Button>
      </DialogActions>
    </Dialog>
  );
}
