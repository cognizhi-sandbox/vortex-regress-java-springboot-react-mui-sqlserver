import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import CardActionArea from "@mui/material/CardActionArea";
import CardContent from "@mui/material/CardContent";
import Typography from "@mui/material/Typography";
import { Link } from "react-router";

import { AreaIcon } from "../components/AreaIcon";
import { PageHeader } from "../components/PageHeader";
import { AREAS } from "../lib/areas";

const [FIRST] = AREAS;

/** The root route: what the product is for, and a card into each primary area. */
export function LandingPage() {
  return (
    <>
      <PageHeader
        title="Welcome"
        description="Record the hours you work and look back over them, all in one place."
        action={
          FIRST && (
            <Button
              component={Link}
              to={FIRST.path}
              variant="contained"
              startIcon={<AreaIcon name="plus" />}
            >
              {FIRST.cta}
            </Button>
          )
        }
      />
      <Box sx={{ display: "grid", gap: 2, gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" } }}>
        {AREAS.map((area, i) => (
          <Card key={area.key} variant="outlined">
            <CardActionArea component={Link} to={area.path} sx={{ height: "100%" }}>
              <CardContent sx={{ p: 2 }}>
                <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, mb: 1.5 }}>
                  <Box
                    sx={{
                      width: 40,
                      height: 40,
                      borderRadius: 1,
                      display: "grid",
                      placeItems: "center",
                      bgcolor: i === 0 ? "primary.light" : "secondary.light",
                      color: i === 0 ? "primary.main" : "secondary.main",
                    }}
                  >
                    <AreaIcon name={area.key} />
                  </Box>
                  <Typography variant="h2" sx={{ fontSize: "1rem" }}>
                    {area.label}
                  </Typography>
                </Box>
                <Typography sx={{ color: "text.secondary", mb: 1.5 }}>
                  {area.description}
                </Typography>
                <Box
                  component="ul"
                  sx={{
                    listStyle: "none",
                    m: 0,
                    p: 0,
                    mb: 2,
                    display: "flex",
                    flexDirection: "column",
                    gap: 0.75,
                  }}
                >
                  {area.highlights.map((h) => (
                    <Typography
                      component="li"
                      key={h}
                      variant="body2"
                      sx={{ color: "text.secondary", fontSize: 13 }}
                    >
                      · {h}
                    </Typography>
                  ))}
                </Box>
                <Box
                  component="span"
                  sx={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 1,
                    height: { xs: 48, md: 36 },
                    px: 2,
                    border: 1,
                    borderColor: "divider",
                    borderRadius: 1,
                    color: "primary.main",
                    fontWeight: 600,
                  }}
                >
                  {area.cta}
                  <AreaIcon name="arrow" />
                </Box>
              </CardContent>
            </CardActionArea>
          </Card>
        ))}
      </Box>
    </>
  );
}
