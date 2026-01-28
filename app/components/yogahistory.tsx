"use client";

import { Box, Typography, Grid, Paper, Divider } from "@mui/material";
import SelfImprovementIcon from "@mui/icons-material/SelfImprovement";
import TimerIcon from "@mui/icons-material/Timer";
import { grey, green } from "@mui/material/colors";

export default function YogaHistoryCard({ exercise }: { exercise: any }) {
  return (
    <Box sx={{ mb: 2 }}>
      <Typography
        variant="subtitle1"
        sx={{
          fontWeight: "bold",
          mb: 1.5,
          display: "flex",
          alignItems: "center",
          gap: 1,
          color: grey[800],
        }}
      >
        <SelfImprovementIcon fontSize="small" sx={{ color: green[600] }} />
        {exercise.name}
      </Typography>

      <Grid container spacing={1.5}>
        {exercise.sets.map((set: any, sIdx: number) => (
          <Grid size={{ xs: "auto" }} key={sIdx}>
            <Paper
              variant="outlined"
              sx={{
                px: 2,
                py: 1.5,
                textAlign: "center",
                minWidth: 140,
                borderRadius: 2,
                bgcolor: green[50],
                border: `1px solid ${green[100]}`,
              }}
            >
              <Box sx={{ display: "flex", flexDirection: "column", gap: 0.5 }}>
                <Typography
                  variant="caption"
                  color="text.secondary"
                  sx={{ fontWeight: "bold" }}
                >
                  REPS: {set.weight}
                </Typography>
                <Divider />
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 0.5,
                  }}
                >
                  <TimerIcon sx={{ fontSize: 14, color: green[700] }} />
                  <Typography variant="body2" sx={{ fontWeight: "bold" }}>
                    {set.reps}s Hold
                  </Typography>
                </Box>
              </Box>
            </Paper>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
}
