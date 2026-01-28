"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import {
  Typography,
  Container,
  CircularProgress,
  Box,
  Paper,
} from "@mui/material";
import { grey, blue } from "@mui/material/colors";
import Showweightlifting from "@/app/components/showweightlifting";
import Showrunning from "@/app/components/showrunning";
import Showyoga from "@/app/components/showyoga";
import CommentSection from "@/app/components/showcomments";

export default function ShowWorkout() {
  const params = useParams();
  const [workout, setWorkout] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const [currentUserId, setCurrentUserId] = useState<string | null>(null);

  useEffect(() => {
    const fetchSingleWorkout = async () => {
      try {
        const response = await fetch(`/api/showworkouts/${params.id}`);
        const data = await response.json();
        setWorkout(data);
      } catch (err) {
        console.error("Error fetching workout:", err);
      } finally {
        setLoading(false);
      }
    };

    const fetchUserIdentity = async () => {
      try {
        const res = await fetch("/api/me");
        if (res.ok) {
          const data = await res.json();
          if (data.userId) {
            console.log("Logged in as:", data.userId);
            setCurrentUserId(data.userId);
          }
        }
      } catch (err) {
        console.error("Failed to fetch user identity:", err);
      }
    };

    if (params.id) {
      fetchSingleWorkout();
      fetchUserIdentity();
    }
  }, [params.id]);

  if (loading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", mt: 10 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (!workout) {
    return <Typography sx={{ p: 4 }}>Workout not found.</Typography>;
  }

  return (
    <Container sx={{ py: 4 }}>
      {/* Header */}
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          textAlign: "center",
          mb: 4,
        }}
      >
        <Typography
          variant="h3"
          component="h1"
          gutterBottom
          sx={{ fontWeight: "bold" }}
        >
          {workout.workoutTitle}
        </Typography>
        <Typography variant="subtitle1" color="text.secondary" sx={{ mb: 2 }}>
          Modality: {workout.modality}
        </Typography>

        {/* Workout Summary */}
        {workout.summary && (
          <Paper
            elevation={0}
            sx={{
              p: 3,
              mt: 1,
              bgcolor: grey[50],
              borderRadius: 4,
              border: `1px solid ${grey[200]}`,
              maxWidth: "800px",
              position: "relative",
            }}
          >
            <Typography
              variant="overline"
              sx={{
                fontWeight: "bold",
                color: blue[700],
                display: "block",
                mb: 1,
              }}
            >
              Workout Description
            </Typography>
            <Typography
              variant="body1"
              sx={{ fontStyle: "italic", color: grey[800], lineHeight: 1.6 }}
            >
              "{workout.summary}"
            </Typography>
          </Paper>
        )}
      </Box>

      {/* Exercise Components */}
      <Box sx={{ mb: 6 }}>
        {(workout.modality === "Strength & Resistance Training (Anaerobic)" ||
          workout.modality === "High-Intensity & Functional Training") && (
          <Showweightlifting
            exercises={workout.exercises}
            workoutId={params.id as string}
          />
        )}
        {workout.modality === "Flexibility and Mobility" && (
          <Showyoga
            exercises={workout.exercises}
            workoutId={params.id as string}
          />
        )}
        {workout.modality === "Cardiovascular (Aerobic) Exercise" && (
          <Showrunning
            exercises={workout.exercises}
            workoutId={params.id as string}
          />
        )}
      </Box>

      <CommentSection
        workoutId={params.id as string}
        initialNumReviews={workout.numReviews}
        currentUserId={currentUserId}
      />
    </Container>
  );
}
