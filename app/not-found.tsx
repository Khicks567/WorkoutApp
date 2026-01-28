"use client";

import Workoutandwins from "../public/WorkoutandWins.png";
import Image from "next/image";
import { Box, Button, Container, Typography, Stack } from "@mui/material";
import HomeIcon from "@mui/icons-material/Home";
import Link from "next/link";

export default function NotFound() {
  return (
    <Box
      sx={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        minHeight: "100vh",
        backgroundColor: "#f5f5f5",
        textAlign: "center",
        p: 3,
      }}
    >
      <Container maxWidth="md">
        <Stack spacing={4} alignItems="center">
          <Box
            sx={{
              position: "relative",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Box
              sx={{
                width: { xs: 200, md: 300 },
                height: { xs: 200, md: 300 },
                opacity: 0.15,
                position: "absolute",
                borderRadius: "50%",
                overflow: "hidden",
                zIndex: 0,
              }}
            >
              <Image
                src={Workoutandwins}
                alt="Workout and Wins Logo Background"
                fill
                style={{ objectFit: "contain" }}
              />
            </Box>

            <Typography
              variant="h1"
              sx={{
                fontSize: { xs: "6rem", md: "10rem" },
                fontWeight: 900,
                color: "#000068",
                position: "relative",
                zIndex: 1,
              }}
            >
              404
            </Typography>
          </Box>

          <Box>
            <Typography variant="h4" gutterBottom sx={{ fontWeight: "bold" }}>
              Whoops! You've dropped the weights.
            </Typography>
            <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
              The page you are looking for has been moved, deleted, or perhaps
              it's just doing an extra set of cardio.
            </Typography>
          </Box>

          <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
            <Button
              variant="contained"
              size="large"
              component={Link}
              href="/"
              startIcon={<HomeIcon />}
              sx={{
                bgcolor: "#000068",
                px: 4,
                py: 1.5,
                borderRadius: "30px",
                "&:hover": { bgcolor: "#00008b" },
              }}
            >
              Back to Home
            </Button>
            <Button
              variant="outlined"
              size="large"
              component={Link}
              href="/displayWorkouts"
              sx={{
                color: "#000068",
                borderColor: "#000068",
                px: 4,
                py: 1.5,
                borderRadius: "30px",
                "&:hover": {
                  borderColor: "#00008b",
                  bgcolor: "rgba(0,0,104,0.04)",
                },
              }}
            >
              Search Workouts
            </Button>
          </Stack>
        </Stack>
      </Container>
    </Box>
  );
}
