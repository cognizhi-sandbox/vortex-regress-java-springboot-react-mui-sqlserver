import { EmptyFrame } from "../components/EmptyFrame";
import { PageHeader } from "../components/PageHeader";

/** Placeholder until the record-time-entry capability builds the form. */
export function RecordPage() {
  return (
    <>
      <PageHeader title="Record a time entry" description="Log the hours you worked on a date." />
      <EmptyFrame
        title="Nothing to show yet"
        message="Recording time entries is coming. This page will hold the form."
      />
    </>
  );
}
