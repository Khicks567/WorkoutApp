"use client";

import { useState, useRef } from "react";
import {
  Box,
  Typography,
  Paper,
  Stack,
  Divider,
  Button,
  Container,
  Snackbar,
  Alert,
  Slide,
  Collapse,
} from "@mui/material";
import { grey, blue } from "@mui/material/colors";
import Timer from "@/app/components/timer";
import SaveIcon from "@mui/icons-material/Save";
import DirectionsRunIcon from "@mui/icons-material/DirectionsRun";
import PlayCircleOutlineIcon from "@mui/icons-material/PlayCircleOutline";
import { useRouter } from "next/navigation";

export default function Showrunning({
  exercises = [],
  workoutId,
}: {
  exercises?: any[];
  workoutId: string;
}) {
  const router = useRouter();
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const offset = useRef({ x: 0, y: 0 });

  const [expandedVideo, setExpandedVideo] = useState<number | null>(null);

  const [notification, setNotification] = useState({
    open: false,
    message: "",
    severity: "success" as "success" | "error",
  });

  const handleSaveWorkout = async () => {
    const loggedExercises = exercises.map((ex) => ({
      name: ex.name,
      sets: [{ weight: ex.sets || 0, reps: ex.reps || 0 }],
    }));

    try {
      const response = await fetch("/api/saveweights", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ workoutId, loggedExercises }),
      });

      if (response.ok) {
        setNotification({
          open: true,
          message: "Run data synced! Great pace. Redirecting...",
          severity: "success",
        });
        setTimeout(() => router.push("/showsavedworkouts"), 1500);
      }
    } catch (error) {
      setNotification({
        open: true,
        message: "Network error: Run data not saved.",
        severity: "error",
      });
    }
  };

  //  render the correct player
  const renderVideoPlayer = (url: string, source: string) => {
    if (source === "upload" || !url.includes("youtube.com")) {
      return (
        <video width="100%" controls style={{ borderRadius: "12px" }}>
          <source src={url} type="video/mp4" />
          Your browser does not support the video tag.
        </video>
      );
    }

    // YouTube
    const videoId = url.split("v=")[1]?.split("&")[0] || url.split("/").pop();
    return (
      <iframe
        width="100%"
        height="315"
        src={`https://www.youtube.com/embed/${videoId}`}
        title="YouTube video player"
        frameBorder="0"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
        style={{ borderRadius: "12px" }}
      ></iframe>
    );
  };

  const handleMouseDown = (e: any) => {
    setIsDragging(true);
    const clientX = "touches" in e ? e.touches[0].clientX : e.clientX;
    const clientY = "touches" in e ? e.touches[0].clientY : e.clientY;
    offset.current = { x: clientX - position.x, y: clientY - position.y };
  };

  const handleMouseMove = (e: any) => {
    if (!isDragging) return;
    const clientX = "touches" in e ? e.touches[0].clientX : e.clientX;
    const clientY = "touches" in e ? e.touches[0].clientY : e.clientY;
    setPosition({
      x: clientX - offset.current.x,
      y: clientY - offset.current.y,
    });
  };

  const stopDragging = () => setIsDragging(false);

  return (
    <Box
      sx={{
        mt: 4,
        position: "relative",
        minHeight: "100vh",
        bgcolor: "#fcfcfc",
      }}
      onMouseMove={handleMouseMove}
      onTouchMove={handleMouseMove}
      onMouseUp={stopDragging}
      onTouchEnd={stopDragging}
    >
      <Snackbar
        open={notification.open}
        autoHideDuration={4000}
        onClose={() => setNotification({ ...notification, open: false })}
        anchorOrigin={{ vertical: "top", horizontal: "center" }}
        TransitionComponent={(props) => <Slide {...props} direction="down" />}
      >
        <Alert
          severity={notification.severity}
          variant="filled"
          sx={{ width: "100%", fontWeight: "bold" }}
        >
          {notification.message}
        </Alert>
      </Snackbar>

      {/* Floating Timer */}
      <Box
        onMouseDown={handleMouseDown}
        onTouchStart={handleMouseDown}
        sx={{
          position: "fixed",
          bottom: { xs: 100, md: "auto" },
          top: { xs: "auto", md: 100 },
          right: { xs: 20, md: 40 },
          transform: `translate(${position.x}px, ${position.y}px)`,
          zIndex: 3000,
          cursor: isDragging ? "grabbing" : "grab",
          touchAction: "none",
        }}
      >
        <Paper
          elevation={15}
          sx={{
            borderRadius: 4,
            overflow: "hidden",
            border: `2px solid ${blue[500]}`,
          }}
        >
          <Box sx={{ bgcolor: blue[600], height: "8px", width: "100%" }} />
          <Timer />
        </Paper>
      </Box>

      <Container maxWidth="md">
        <Box sx={{ pb: 15 }}>
          <Box sx={{ mb: 6, display: "flex", alignItems: "center", gap: 2 }}>
            <DirectionsRunIcon sx={{ fontSize: 48, color: blue[700] }} />
            <Typography
              variant="h3"
              sx={{ fontWeight: "900", letterSpacing: -1 }}
            >
              LIVE TRACK
            </Typography>
          </Box>

          {exercises.map((exercise, index) => (
            <Paper
              key={index}
              elevation={0}
              sx={{
                p: 4,
                mb: 4,
                borderRadius: 4,
                border: "1px solid",
                borderColor: grey[200],
                bgcolor: "white",
              }}
            >
              <Stack
                direction="row"
                justifyContent="space-between"
                alignItems="flex-start"
              >
                <Typography
                  variant="h5"
                  sx={{ fontWeight: "900", mb: 2, textTransform: "uppercase" }}
                >
                  {exercise.name}
                </Typography>

                {exercise.videoUrl && (
                  <Button
                    startIcon={<PlayCircleOutlineIcon />}
                    size="small"
                    onClick={() =>
                      setExpandedVideo(expandedVideo === index ? null : index)
                    }
                    sx={{ color: blue[700], fontWeight: "bold" }}
                  >
                    {expandedVideo === index ? "Close Video" : "Watch Demo"}
                  </Button>
                )}
              </Stack>

              {/* VIDEO COLLAPSE SECTION */}
              {exercise.videoUrl && (
                <Collapse in={expandedVideo === index}>
                  <Box sx={{ mb: 3, mt: 1 }}>
                    {renderVideoPlayer(exercise.videoUrl, exercise.videoSource)}
                  </Box>
                </Collapse>
              )}

              {exercise.notes && (
                <Box
                  sx={{
                    mb: 3,
                    p: 2,
                    bgcolor: grey[50],
                    borderRadius: 2,
                    borderLeft: `6px solid ${blue[500]}`,
                  }}
                >
                  <Typography
                    variant="body2"
                    sx={{ fontWeight: 600, color: grey[700] }}
                  >
                    STRATEGY: {exercise.notes}
                  </Typography>
                </Box>
              )}

              <Divider sx={{ mb: 3 }} />

              <Stack
                direction={{ xs: "column", sm: "row" }}
                spacing={3}
                justifyContent="space-around"
              >
                <Box sx={{ textAlign: "center" }}>
                  <Typography
                    variant="caption"
                    sx={{ fontWeight: 800, color: blue[600] }}
                  >
                    DISTANCE
                  </Typography>
                  <Typography variant="h4" sx={{ fontWeight: 900 }}>
                    {exercise.sets}{" "}
                    <span style={{ fontSize: "1rem", color: grey[500] }}>
                      mi
                    </span>
                  </Typography>
                </Box>
                <Box sx={{ textAlign: "center" }}>
                  <Typography
                    variant="caption"
                    sx={{ fontWeight: 800, color: blue[600] }}
                  >
                    TARGET TIME
                  </Typography>
                  <Typography variant="h4" sx={{ fontWeight: 900 }}>
                    {exercise.reps}{" "}
                    <span style={{ fontSize: "1rem", color: grey[500] }}>
                      sec
                    </span>
                  </Typography>
                </Box>
                <Box sx={{ textAlign: "center" }}>
                  <Typography
                    variant="caption"
                    sx={{ fontWeight: 800, color: blue[600] }}
                  >
                    RECOVERY
                  </Typography>
                  <Typography variant="h4" sx={{ fontWeight: 900 }}>
                    {exercise.rest || "0"}{" "}
                    <span style={{ fontSize: "1rem", color: grey[500] }}>
                      s
                    </span>
                  </Typography>
                </Box>
              </Stack>
            </Paper>
          ))}

          <Button
            fullWidth
            variant="contained"
            size="large"
            startIcon={<SaveIcon />}
            onClick={handleSaveWorkout}
            sx={{
              py: 2.5,
              borderRadius: 4,
              fontWeight: "900",
              fontSize: "1.2rem",
              bgcolor: grey[900],
              "&:hover": { bgcolor: "#000" },
              boxShadow: "0 8px 25px rgba(0,0,0,0.2)",
            }}
          >
            END RUN & SYNC
          </Button>
        </Box>
      </Container>
    </Box>
  );
}
