"use client";

import { Box, Typography, Paper, Stack } from "@mui/material";
import Grid from "@mui/material/Grid";
import FitnessCenterIcon from "@mui/icons-material/FitnessCenter";
import { grey, orange } from "@mui/material/colors";

export default function WeightHistoryCard({ exercise }: { exercise: any }) {
  return (
    <Box sx={{ mb: 3 }}>
      {/* Exercise Header */}
      <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 1.5 }}>
        <FitnessCenterIcon fontSize="small" sx={{ color: orange[800] }} />
        <Typography
          variant="subtitle1"
          sx={{
            fontWeight: "900",
            color: grey[900],
            textTransform: "uppercase",
            letterSpacing: 0.5,
          }}
        >
          {exercise.name}
        </Typography>
      </Stack>

      {/* Sets */}
      <Grid container spacing={1.5}>
        {exercise.sets.map((set: any, sIdx: number) => (
          <Grid key={sIdx}>
            <Paper
              elevation={0}
              sx={{
                px: 2.5,
                py: 1.5,
                textAlign: "center",
                minWidth: 120,
                borderRadius: 3,
                bgcolor: "white",
                border: `1px solid ${grey[200]}`,
                boxShadow: "0 4px 12px rgba(0,0,0,0.03)",
                transition: "transform 0.2s, border-color 0.2s",
                "&:hover": {
                  transform: "translateY(-2px)",
                  borderColor: orange[300],
                },
              }}
            >
              <Typography
                variant="caption"
                display="block"
                color="text.secondary"
                sx={{ fontWeight: "800", letterSpacing: 1, mb: 0.5 }}
              >
                SET {sIdx + 1}
              </Typography>

              <Typography
                variant="body1"
                sx={{ fontWeight: "900", color: grey[800] }}
              >
                {set.reps}{" "}
                <small style={{ fontWeight: 500, color: grey[500] }}>
                  REPS
                </small>
                <span
                  style={{
                    color: orange[700],
                    margin: "0 8px",
                    fontWeight: 300,
                  }}
                >
                  |
                </span>
                {set.weight}
                <small style={{ fontWeight: 500, color: grey[500] }}>LBS</small>
              </Typography>
            </Paper>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
}
