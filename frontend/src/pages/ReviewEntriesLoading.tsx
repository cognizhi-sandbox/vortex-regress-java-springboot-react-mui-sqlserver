import { RequireSignIn } from "../auth/RequireSignIn";
import { PageHeader } from "../components/PageHeader";

/**
 * What the Review entries route shows while its code loads (the Data Grid and the charts are a
 * separate chunk): the page's heading, and the sign-in prompt for someone who is not signed in.
 */
export function ReviewEntriesLoading() {
  return (
    <>
      <PageHeader
        title="Review entries"
        description="Your time entries, newest first, and your hours per day."
      />
      <RequireSignIn>{null}</RequireSignIn>
    </>
  );
}
