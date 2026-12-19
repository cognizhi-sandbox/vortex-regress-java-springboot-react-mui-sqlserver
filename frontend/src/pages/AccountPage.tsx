import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Chip from "@mui/material/Chip";
import CircularProgress from "@mui/material/CircularProgress";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { useQuery } from "@tanstack/react-query";

import { PageHeader } from "../components/PageHeader";
import { fetchMe, type Me } from "../lib/api";

const CAN: { text: string; admin: boolean }[] = [
  { text: "Record your own time entries", admin: false },
  { text: "Review your own entries and daily hours", admin: false },
  { text: "See everyone's entries", admin: true },
  { text: "Lock a week", admin: true },
];

function Details({ me }: { me: Me }) {
  const isAdmin = me.roles.includes("Admin");
  return (
    <Box
      sx={{
        display: "grid",
        gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" },
        gap: 2,
        alignItems: "start",
      }}
    >
      <Card variant="outlined" aria-labelledby="identity">
        <CardContent>
          <Typography id="identity" component="h2" sx={{ fontWeight: 600, fontSize: 18 }}>
            {me.name}
          </Typography>
          <Typography sx={{ color: "text.secondary", fontSize: 13, mb: 2 }}>
            Signed in with Microsoft Entra ID
          </Typography>
          <Box
            component="dl"
            sx={{ display: "grid", gridTemplateColumns: "140px 1fr", gap: 1.5, m: 0, fontSize: 14 }}
          >
            <Box component="dt" sx={{ color: "text.secondary", fontSize: 12, fontWeight: 600 }}>
              Name
            </Box>
            <Box component="dd" sx={{ m: 0 }}>
              {me.name}
            </Box>
            <Box component="dt" sx={{ color: "text.secondary", fontSize: 12, fontWeight: 600 }}>
              Role
            </Box>
            <Box component="dd" sx={{ m: 0 }}>
              <Stack direction="row" spacing={1} aria-label="Your roles">
                {me.roles.length === 0 && <Typography color="text.secondary">No roles</Typography>}
                {me.roles.map((role) => (
                  <Chip key={role} label={role} size="small" />
                ))}
              </Stack>
            </Box>
            <Box component="dt" sx={{ color: "text.secondary", fontSize: 12, fontWeight: 600 }}>
              Account ID
            </Box>
            <Box
              component="dd"
              sx={{
                m: 0,
                wordBreak: "break-all",
                fontFamily: "ui-monospace, 'SF Mono', Menlo, Consolas, monospace",
                fontSize: 13,
              }}
            >
              {me.subject}
            </Box>
          </Box>
        </CardContent>
      </Card>
      <Card variant="outlined">
        <CardContent>
          <Typography component="h2" sx={{ fontWeight: 600, fontSize: 16 }}>
            What the {me.roles.includes("Admin") ? "Admin" : "Reader"} role lets you do
          </Typography>
          <Typography sx={{ color: "text.secondary", fontSize: 13, mb: 1.5 }}>
            Roles come from your Microsoft account. Ask your administrator if yours is wrong.
          </Typography>
          <Box component="ul" sx={{ listStyle: "none", p: 0, m: 0 }}>
            {CAN.map(({ text, admin }) => {
              const allowed = !admin || isAdmin;
              return (
                <Box
                  component="li"
                  key={text}
                  sx={{ display: "flex", gap: 1, py: 0.75, fontSize: 14 }}
                >
                  <span aria-hidden="true">{allowed ? "✓" : "✕"}</span>
                  <span>{text}</span>
                  {!allowed && (
                    <Typography
                      component="span"
                      sx={{ color: "text.secondary", fontSize: 12, ml: "auto" }}
                    >
                      Admin only
                    </Typography>
                  )}
                </Box>
              );
            })}
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
}

/** Product access: who is signed in, their roles, and what the roles allow, as the API sees them. */
export function AccountPage() {
  const me = useQuery({ queryKey: ["me"], queryFn: fetchMe });
  return (
    <>
      <PageHeader
        title="Account"
        description="Who you're signed in as, and what your role lets you do."
      />
      {me.isPending && <CircularProgress size={24} aria-label="Loading your account" />}
      {me.isError && <Alert severity="error">{me.error.message}</Alert>}
      {me.data && <Details me={me.data} />}
    </>
  );
}
