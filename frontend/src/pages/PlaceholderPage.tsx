import Button from "@mui/material/Button";
import { Link } from "react-router";

import { EmptyState } from "../components/EmptyState";
import { PageHeader } from "../components/PageHeader";
import type { Area } from "../lib/areas";

/** An area's page until its capability replaces it: the shared empty frame inside the shell. */
export function PlaceholderPage({ area }: { area: Area }) {
  return (
    <>
      <PageHeader title={area.pageTitle} description={area.pageDescription} />
      <EmptyState
        title="Nothing here yet"
        message="This part of the application is on its way. Head back to the landing page in the meantime."
        action={
          <Button component={Link} to="/" variant="outlined">
            Back to the landing page
          </Button>
        }
      />
    </>
  );
}
