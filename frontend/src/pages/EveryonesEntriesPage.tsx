import Alert from "@mui/material/Alert";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router";

import { EmptyFrame } from "../components/EmptyFrame";
import { Frame } from "../components/Frame";
import { ShieldIcon } from "../components/icons";
import { PageHeader } from "../components/PageHeader";
import { fetchMe } from "../lib/api";

/**
 * Everyone's entries, for Admins. The list itself comes with Review entries; a Reader is told
 * why they cannot see it (the server refuses them too).
 */
export function EveryonesEntriesPage() {
  const me = useQuery({ queryKey: ["me"], queryFn: fetchMe });
  const navigate = useNavigate();
  const header = (
    <PageHeader title="Everyone's entries" description="All users' time entries, for Admins." />
  );
  if (me.isError) return <Alert severity="error">{me.error.message}</Alert>;
  if (!me.data) return header;
  if (me.data.roles.includes("Admin")) {
    return (
      <>
        {header}
        <EmptyFrame
          title="Nothing to show yet"
          message="Everyone's entries show up here once Review entries lists them."
        />
      </>
    );
  }
  const role = me.data.roles.includes("Reader") ? "the Reader role" : "no Admin role";
  return (
    <>
      {header}
      <Frame
        role="alert"
        tone="warning"
        icon={<ShieldIcon />}
        title="You don't have access to everyone's entries"
        message={`You're signed in as ${me.data.name} with ${role}, which can see your own entries only. If you need this, ask your administrator to give you the Admin role.`}
        badge={
          <Chip
            label="Admin only"
            size="small"
            sx={{
              bgcolor: "warning.light",
              color: "warning.dark",
              fontWeight: 600,
              mb: 1.5,
              height: 22,
            }}
          />
        }
      >
        <Button
          variant="contained"
          startIcon={<ShieldIcon />}
          onClick={() => void navigate("/account")}
        >
          Check your role
        </Button>
      </Frame>
    </>
  );
}
