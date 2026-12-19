import Alert from "@mui/material/Alert";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogContentText from "@mui/material/DialogContentText";
import DialogTitle from "@mui/material/DialogTitle";
import TextField from "@mui/material/TextField";
import { useMutation } from "@tanstack/react-query";
import { useState } from "react";

import { lockWeek } from "../lib/entries";
import { today } from "../lib/timeEntry";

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
  const lock = useMutation({
    mutationFn: lockWeek,
    onSuccess: (monday) => {
      onLocked(monday);
      onClose();
    },
  });
  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="xs" aria-labelledby="lock-title">
      <DialogTitle id="lock-title">Lock a week</DialogTitle>
      <DialogContent>
        <DialogContentText sx={{ mb: 2 }}>
          Pick any date and the whole week is locked. Nobody can add entries dated in a locked week.
        </DialogContentText>
        <TextField
          label="Date"
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          fullWidth
          slotProps={{ inputLabel: { shrink: true } }}
        />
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
