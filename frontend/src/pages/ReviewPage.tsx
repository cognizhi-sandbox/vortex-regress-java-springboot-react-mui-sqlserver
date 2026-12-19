import Button from "@mui/material/Button";
import { useNavigate } from "react-router";

import { EmptyFrame } from "../components/EmptyFrame";
import { PlusIcon } from "../components/icons";
import { PageHeader } from "../components/PageHeader";

/** Placeholder until the review-entries capability builds the list. */
export function ReviewPage() {
  const navigate = useNavigate();
  return (
    <>
      <PageHeader title="Review entries" description="Your time entries, newest first." />
      <EmptyFrame
        title="Nothing to show yet"
        message="Entries you record show up here, newest first. Record the hours you worked today to get started."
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
    </>
  );
}
