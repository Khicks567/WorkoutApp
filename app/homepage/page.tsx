"use client";

import WorkoutandWins from "../../public/WorkoutandWins.png";
import Image from "next/image";
import {
  Box,
  Button,
  Container,
  Typography,
  Card,
  CardContent,
  Stack,
  Paper,
} from "@mui/material";
import Grid from "@mui/material/Grid";
import Link from "next/link";

import FitnessCenterIcon from "@mui/icons-material/FitnessCenter";
import RestaurantMenuIcon from "@mui/icons-material/RestaurantMenu";
import AddAPhotoIcon from "@mui/icons-material/AddAPhoto";
import RocketLaunchIcon from "@mui/icons-material/RocketLaunch";

export default function Homepage() {
  const features = [
    {
      title: "Custom Workouts",
      description:
        "Build and track your exercise routines with video support to ensure perfect form.",
      icon: <FitnessCenterIcon sx={{ fontSize: 40, color: "#2196f3" }} />,
    },
    {
      title: "Calorie Tracking",
      description:
        "Monitor your daily intake and macros to fuel your body for maximum performance.",
      icon: <RestaurantMenuIcon sx={{ fontSize: 40, color: "#f44336" }} />,
    },
    {
      title: "Visual Progress",
      description:
        "Upload and organize progress pictures to see your transformation over time.",
      icon: <AddAPhotoIcon sx={{ fontSize: 40, color: "#4caf50" }} />,
    },
  ];

  return (
    <Box sx={{ bgcolor: "background.default", minHeight: "100vh" }}>
      <Box
        sx={{
          background: "linear-gradient(45deg, #000068 30%, #0000a5 90%)",
          color: "white",
          pt: { xs: 12, md: 18 },
          pb: 10,
          textAlign: "center",
        }}
      >
        <Container maxWidth="md">
          {/* --- LOGO  --- */}
          <Box
            sx={{
              display: "flex",
              justifyContent: "center",
              mb: 4,
            }}
          >
            <Paper
              elevation={6}
              sx={{
                width: 120,
                height: 120,
                borderRadius: "50%",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                bgcolor: "white",
                overflow: "hidden",
                border: "4px solid rgba(255,255,255,0.3)",
              }}
            >
              <Image
                src={WorkoutandWins}
                alt="Workout and Wins Logo"
                width={100}
                height={100}
                style={{ objectFit: "contain" }}
                priority
              />
            </Paper>
          </Box>

          <Typography
            variant="h2"
            fontWeight="800"
            gutterBottom
            sx={{ fontSize: { xs: "2.5rem", md: "3.75rem" } }}
          >
            WORKOUTS & WINS
          </Typography>
          <Typography
            variant="h5"
            sx={{ mb: 4, opacity: 0.9, fontWeight: 300 }}
          >
            The all-in-one platform to track your routines, manage your
            nutrition, and visualize your fitness transformation.
          </Typography>

          <Stack
            direction={{ xs: "column", sm: "row" }}
            spacing={2}
            justifyContent="center"
          >
            <Button
              component={Link}
              href="/siginup"
              variant="contained"
              size="large"
              startIcon={<RocketLaunchIcon />}
              sx={{
                bgcolor: "white",
                color: "#000068",
                fontWeight: "bold",
                px: 4,
                py: 1.5,
                "&:hover": { bgcolor: "#f0f0f0" },
              }}
            >
              Get Started
            </Button>
            <Button
              component={Link}
              href="/login"
              variant="outlined"
              size="large"
              sx={{
                color: "white",
                borderColor: "white",
                px: 4,
                py: 1.5,
                borderWidth: 2,
                "&:hover": {
                  borderColor: "#ccc",
                  bgcolor: "rgba(255,255,255,0.1)",
                  borderWidth: 2,
                },
              }}
            >
              Login
            </Button>
          </Stack>
        </Container>
      </Box>

      {/* --- FEATURES  --- */}
      <Container maxWidth="lg" sx={{ py: 10 }}>
        <Typography
          variant="h4"
          textAlign="center"
          fontWeight="700"
          gutterBottom
          sx={{ mb: 6 }}
        >
          Everything you need to succeed
        </Typography>

        <Grid container spacing={4}>
          {features.map((feature, index) => (
            <Grid size={{ xs: 12, md: 4 }} key={index}>
              <Card
                sx={{
                  height: "100%",
                  textAlign: "center",
                  borderRadius: 4,
                  boxShadow: "0 4px 20px rgba(0,0,0,0.08)",
                  transition: "transform 0.3s",
                  "&:hover": { transform: "translateY(-10px)" },
                }}
              >
                <CardContent sx={{ p: 4 }}>
                  <Box sx={{ mb: 2 }}>{feature.icon}</Box>
                  <Typography variant="h5" fontWeight="bold" gutterBottom>
                    {feature.title}
                  </Typography>
                  <Typography variant="body1" color="text.secondary">
                    {feature.description}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Container>

      {/* --- FOOTER --- */}
      <Box sx={{ bgcolor: "#f5f5f5", py: 8, textAlign: "center" }}>
        <Container maxWidth="sm">
          <Typography variant="h5" fontWeight="bold" gutterBottom>
            Ready to crush your goals?
          </Typography>
          <Typography color="text.secondary" sx={{ mb: 3 }}>
            Join hundreds of others tracking their wins every single day.
          </Typography>
          <Button
            component={Link}
            href="/siginup"
            variant="contained"
            color="primary"
            size="large"
            sx={{ fontWeight: "bold" }}
          >
            Create Your Free Account
          </Button>
        </Container>
      </Box>
    </Box>
  );
}
