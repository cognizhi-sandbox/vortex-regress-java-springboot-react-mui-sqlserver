import Button from "@mui/material/Button";
import { Link } from "react-router";

import { AreaIcon } from "../components/AreaIcon";
import { EmptyState } from "../components/EmptyState";
import { PageHeader } from "../components/PageHeader";
import { AREAS, type Area } from "../lib/areas";

/** An area's page until its capability replaces it: the shared empty frame inside the shell. */
export function PlaceholderPage({ area }: { area: Area }) {
  const [first] = AREAS;
  return (
    <>
      <PageHeader
        title={area.pageTitle}
        description={area.pageDescription}
        action={
          first &&
          first.key !== area.key && (
            <Button
              component={Link}
              to={first.path}
              variant="contained"
              startIcon={<AreaIcon name="plus" />}
            >
              {first.cta}
            </Button>
          )
        }
      />
      <EmptyState
        title={area.empty.title}
        message={area.empty.message}
        action={
          <Button
            component={Link}
            to={area.empty.to}
            variant="contained"
            startIcon={area.empty.to === "/" ? undefined : <AreaIcon name="plus" />}
          >
            {area.empty.cta}
          </Button>
        }
      />
    </>
  );
}
