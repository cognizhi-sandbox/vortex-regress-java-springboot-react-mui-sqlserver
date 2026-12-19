import Box from "@mui/material/Box";
import Card from "@mui/material/Card";
import CardActionArea from "@mui/material/CardActionArea";
import Typography from "@mui/material/Typography";
import type { ComponentType } from "react";
import Button from "@mui/material/Button";
import { Link as RouterLink, useNavigate } from "react-router";

import { ArrowIcon, ChartIcon, ClockIcon, PlusIcon, ShieldIcon } from "../components/icons";
import { PageHeader } from "../components/PageHeader";

const AREAS: {
  name: string;
  to: string;
  description: string;
  cta: string;
  Icon: ComponentType;
  bg: string;
  fg: string;
}[] = [
  {
    name: "Record a time entry",
    to: "/record",
    description: "Log the hours you worked on a date, with a short note.",
    cta: "Record hours",
    Icon: ClockIcon,
    bg: "primary.light",
    fg: "primary.main",
  },
  {
    name: "Review entries",
    to: "/review",
    description:
      "See your entries newest first, and your hours per day on a chart with public holidays marked.",
    cta: "Review entries",
    Icon: ChartIcon,
    bg: "secondary.light",
    fg: "secondary.main",
  },
  {
    name: "Account",
    to: "/account",
    description: "Check who you are signed in as and which role you have.",
    cta: "View account",
    Icon: ShieldIcon,
    bg: "background.default",
    fg: "text.secondary",
  },
];

const RULES = [
  {
    title: "Hours per entry",
    text: "More than 0 and at most 24. You can add several entries for the same day.",
  },
  {
    title: "Today or earlier",
    text: "Dates in the future can't be recorded, and nor can dates in a locked week.",
  },
  {
    title: "Short notes",
    text: "Up to 500 characters. Saved entries can't be edited, so check before you save.",
  },
];

/** The landing page: one card linking to each primary area, and the rules for entries. */
export function HomePage() {
  const navigate = useNavigate();
  return (
    <>
      <PageHeader
        title="Welcome back"
        description="Record the hours you worked and review where your time went."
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
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", md: "repeat(3, 1fr)" },
          gap: { xs: 1.5, md: 2 },
        }}
      >
        {AREAS.map(({ name, to, description, cta, Icon, bg, fg }) => (
          <Card key={to} variant="outlined" sx={{ "&:hover": { boxShadow: 2 } }}>
            <CardActionArea
              component={RouterLink}
              to={to}
              aria-label={name}
              sx={{
                p: 2,
                height: "100%",
                display: "flex",
                flexDirection: "column",
                alignItems: "stretch",
                gap: 1,
                minHeight: 48,
              }}
            >
              <Box
                sx={{
                  width: 40,
                  height: 40,
                  borderRadius: 1,
                  display: "grid",
                  placeItems: "center",
                  bgcolor: bg,
                  color: fg,
                  mb: 0.5,
                }}
              >
                <Icon />
              </Box>
              <Typography sx={{ fontWeight: 600, fontSize: 16 }}>{name}</Typography>
              <Typography sx={{ color: "text.secondary", flex: 1, lineHeight: 1.5, fontSize: 14 }}>
                {description}
              </Typography>
              <Box
                aria-hidden="true"
                sx={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 0.75,
                  color: "primary.main",
                  fontWeight: 600,
                  mt: 1,
                  fontSize: 14,
                }}
              >
                {cta}
                <ArrowIcon sx={{ fontSize: 16 }} />
              </Box>
            </CardActionArea>
          </Card>
        ))}
      </Box>
      <Typography
        component="h2"
        sx={{ fontSize: 14, lineHeight: "normal", fontWeight: 600, mt: 4, color: "text.secondary" }}
      >
        Good to know
      </Typography>
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", md: "repeat(3, 1fr)" },
          gap: { xs: 1.5, md: 2 },
          mt: 3,
        }}
      >
        {RULES.map((r, i) => (
          <Box key={r.title} sx={{ display: "flex", gap: 1.5, alignItems: "flex-start" }}>
            <Box
              aria-hidden="true"
              sx={{
                width: 28,
                height: 28,
                borderRadius: "50%",
                bgcolor: "primary.light",
                color: "text.secondary",
                display: "grid",
                placeItems: "center",
                fontWeight: 600,
                fontSize: 13,
                flex: "none",
              }}
            >
              {i + 1}
            </Box>
            <Box>
              <Typography sx={{ fontWeight: 700, fontSize: 14, mb: 0.25 }}>{r.title}</Typography>
              <Typography sx={{ color: "text.secondary", fontSize: 13, lineHeight: 1.45 }}>
                {r.text}
              </Typography>
            </Box>
          </Box>
        ))}
      </Box>
    </>
  );
}
