"use client";

import { Box, Typography, Paper, Divider, Stack } from "@mui/material";
import Grid from "@mui/material/Grid";
import DirectionsRunIcon from "@mui/icons-material/DirectionsRun";
import { grey, blue } from "@mui/material/colors";

export default function RunningHistoryCard({ exercise }: { exercise: any }) {
  return (
    <Box sx={{ mb: 3 }}>
      <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 1.5 }}>
        <DirectionsRunIcon sx={{ color: blue[700] }} />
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

      <Grid container spacing={2}>
        {exercise.sets.map((set: any, sIdx: number) => (
          <Grid key={sIdx}>
            <Paper
              elevation={0}
              sx={{
                px: 3,
                py: 2,
                minWidth: 160,
                borderRadius: 3,
                bgcolor: "white",
                border: `1px solid ${grey[200]}`,
                display: "flex",
                alignItems: "center",
                gap: 2,
                transition: "0.2s",
                "&:hover": { borderColor: blue[300], bgcolor: blue[50] },
              }}
            >
              <Box sx={{ textAlign: "center" }}>
                <Typography
                  variant="caption"
                  sx={{ fontWeight: "800", color: blue[600], display: "block" }}
                >
                  DISTANCE
                </Typography>
                <Typography variant="h6" sx={{ fontWeight: "900" }}>
                  {set.weight}{" "}
                  <small style={{ fontSize: "0.7rem", color: grey[500] }}>
                    mi
                  </small>
                </Typography>
              </Box>

              <Divider
                orientation="vertical"
                flexItem
                sx={{ borderStyle: "dashed" }}
              />

              <Box sx={{ textAlign: "center" }}>
                <Typography
                  variant="caption"
                  sx={{ fontWeight: "800", color: blue[600], display: "block" }}
                >
                  TIME
                </Typography>
                <Typography variant="h6" sx={{ fontWeight: "900" }}>
                  {set.reps}{" "}
                  <small style={{ fontSize: "0.7rem", color: grey[500] }}>
                    s
                  </small>
                </Typography>
              </Box>
            </Paper>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
}
