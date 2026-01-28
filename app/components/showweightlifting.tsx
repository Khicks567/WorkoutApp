"use client";

import { useState, useRef } from "react";
import {
  Box,
  Typography,
  TextField,
  Paper,
  Stack,
  Button,
  CircularProgress,
  Snackbar,
  Alert,
  Slide,
  InputAdornment,
  Container,
  Chip,
  Collapse,
} from "@mui/material";
import Timer from "@/app/components/timer";
import { grey, blue } from "@mui/material/colors";
import SaveIcon from "@mui/icons-material/Save";
import FitnessCenterIcon from "@mui/icons-material/FitnessCenter";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import PlayCircleOutlineIcon from "@mui/icons-material/PlayCircleOutline";
import { useRouter } from "next/navigation";

export default function Showweightlifting({
  exercises = [],
  workoutId,
}: {
  exercises?: any[];
  workoutId?: string;
}) {
  const router = useRouter();
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const offset = useRef({ x: 0, y: 0 });
  const [logs, setLogs] = useState<Record<number, Record<number, string>>>({});
  const [isSaving, setIsSaving] = useState(false);

  const [expandedVideo, setExpandedVideo] = useState<number | null>(null);

  const [notification, setNotification] = useState({
    open: false,
    message: "",
    severity: "success" as "success" | "error",
  });

  // ---  Render Player ---
  const renderVideoPlayer = (url: string, source: string) => {
    if (source === "upload" || !url.includes("youtube.com")) {
      return (
        <video
          width="100%"
          controls
          style={{ borderRadius: "12px", marginBottom: "16px" }}
        >
          <source src={url} type="video/mp4" />
          Your browser does not support the video tag.
        </video>
      );
    }
    const videoId = url.split("v=")[1]?.split("&")[0] || url.split("/").pop();
    return (
      <iframe
        width="100%"
        height="315"
        src={`https://www.youtube.com/embed/${videoId}`}
        title="Exercise Demo"
        frameBorder="0"
        allowFullScreen
        style={{ borderRadius: "12px", marginBottom: "16px" }}
      ></iframe>
    );
  };

  const handleWeightChange = (exIdx: number, setIdx: number, value: string) => {
    setLogs((prev) => ({
      ...prev,
      [exIdx]: { ...prev[exIdx], [setIdx]: value },
    }));
  };

  const handleSaveSession = async () => {
    if (isSaving) return;
    setIsSaving(true);
    try {
      const loggedExercises = exercises.map((ex, exIdx) => ({
        exerciseId: ex._id,
        name: ex.name,
        sets: Array.from({ length: ex.sets || 0 }).map((_, setIdx) => ({
          reps: ex.reps,
          weight: Number(logs[exIdx]?.[setIdx]) || 0,
        })),
      }));
      const response = await fetch("/api/saveweights", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ workoutId, loggedExercises }),
      });
      if (response.ok) {
        setNotification({
          open: true,
          message: "Session logged! Great work.",
          severity: "success",
        });
        setTimeout(() => router.push("/showsavedworkouts"), 1500);
      }
    } catch (err) {
      setNotification({
        open: true,
        message: "Failed to save.",
        severity: "error",
      });
      setIsSaving(false);
    }
  };

  // Dragging Logic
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

  if (!exercises || exercises.length === 0)
    return (
      <Box sx={{ display: "flex", justifyContent: "center", mt: 10 }}>
        <CircularProgress />
      </Box>
    );

  return (
    <Box
      sx={{ mt: 4, position: "relative", minHeight: "100vh" }}
      onMouseMove={handleMouseMove}
      onTouchMove={handleMouseMove}
      onMouseUp={() => setIsDragging(false)}
      onTouchEnd={() => setIsDragging(false)}
    >
      <Snackbar
        open={notification.open}
        autoHideDuration={4000}
        onClose={() => setNotification({ ...notification, open: false })}
        anchorOrigin={{ vertical: "top", horizontal: "center" }}
      >
        <Alert
          severity={notification.severity}
          variant="filled"
          sx={{ width: "100%", boxShadow: 3 }}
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
          top: { xs: "auto", md: 100 },
          bottom: { xs: 100, md: "auto" },
          right: { xs: 20, md: 40 },
          zIndex: 3000,
          cursor: isDragging ? "grabbing" : "grab",
          transform: `translate(${position.x}px, ${position.y}px)`,
          touchAction: "none",
        }}
      >
        <Paper
          elevation={12}
          sx={{
            borderRadius: 4,
            overflow: "hidden",
            border: `2px solid ${grey[800]}`,
          }}
        >
          <Box sx={{ bgcolor: grey[900], height: "8px", width: "100%" }} />
          <Timer />
        </Paper>
      </Box>

      <Box sx={{ maxWidth: "800px", mx: "auto", px: 2, pb: 20 }}>
        <Box sx={{ mb: 4, display: "flex", alignItems: "center", gap: 2 }}>
          <FitnessCenterIcon sx={{ fontSize: 40, color: "primary.main" }} />
          <Typography variant="h4" sx={{ fontWeight: "800" }}>
            Live Session
          </Typography>
        </Box>

        {exercises.map((exercise, exIdx) => (
          <Paper
            key={exIdx}
            elevation={0}
            sx={{
              p: 3,
              mb: 4,
              borderRadius: 3,
              border: "1px solid",
              borderColor: "divider",
            }}
          >
            <Box
              sx={{ display: "flex", justifyContent: "space-between", mb: 1 }}
            >
              <Typography variant="h5" sx={{ fontWeight: "800" }}>
                {exercise.name}
              </Typography>
              <Stack direction="row" spacing={1}>
                {exercise.videoUrl && (
                  <Button
                    size="small"
                    startIcon={<PlayCircleOutlineIcon />}
                    onClick={() =>
                      setExpandedVideo(expandedVideo === exIdx ? null : exIdx)
                    }
                  >
                    Demo
                  </Button>
                )}
                <Chip
                  label={`${exercise.rest}s Rest`}
                  variant="outlined"
                  size="small"
                  sx={{ fontWeight: "bold" }}
                />
              </Stack>
            </Box>

            {/* VIDEO COLLAPSE */}
            <Collapse in={expandedVideo === exIdx}>
              {exercise.videoUrl &&
                renderVideoPlayer(exercise.videoUrl, exercise.videoSource)}
            </Collapse>

            {exercise.notes && (
              <Box
                sx={{
                  mb: 3,
                  p: 2,
                  bgcolor: blue[50],
                  borderRadius: 2,
                  display: "flex",
                  gap: 1,
                }}
              >
                <InfoOutlinedIcon fontSize="small" color="info" />
                <Typography
                  variant="body2"
                  color="info.main"
                  sx={{ fontStyle: "italic" }}
                >
                  {exercise.notes}
                </Typography>
              </Box>
            )}

            <Stack spacing={1.5}>
              {Array.from({ length: exercise.sets || 0 }).map((_, setIdx) => (
                <Box
                  key={setIdx}
                  sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    p: 2,
                    bgcolor: grey[50],
                    borderRadius: 2,
                  }}
                >
                  <Typography sx={{ fontWeight: "bold", color: grey[700] }}>
                    SET {setIdx + 1}
                  </Typography>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                    <Typography variant="body2" sx={{ fontWeight: "bold" }}>
                      {exercise.reps}{" "}
                      <span style={{ color: grey[500] }}>REPS</span>
                    </Typography>
                    <TextField
                      size="small"
                      type="number"
                      placeholder="0"
                      value={logs[exIdx]?.[setIdx] || ""}
                      onChange={(e) =>
                        handleWeightChange(exIdx, setIdx, e.target.value)
                      }
                      InputProps={{
                        endAdornment: (
                          <InputAdornment position="end">lbs</InputAdornment>
                        ),
                      }}
                      sx={{ width: 110, bgcolor: "white" }}
                    />
                  </Box>
                </Box>
              ))}
            </Stack>
          </Paper>
        ))}

        {/* Fixed Footer Save Button */}
        <Box
          sx={{
            position: "fixed",
            bottom: 0,
            left: 0,
            right: 0,
            p: 2,
            bgcolor: "background.paper",
            borderTop: "1px solid",
            borderColor: "divider",
            zIndex: 1000,
          }}
        >
          <Container maxWidth="sm">
            <Button
              fullWidth
              variant="contained"
              color="primary"
              size="large"
              startIcon={
                isSaving ? (
                  <CircularProgress size={20} color="inherit" />
                ) : (
                  <SaveIcon />
                )
              }
              onClick={handleSaveSession}
              disabled={isSaving}
              sx={{
                py: 1.5,
                borderRadius: 2,
                fontWeight: "800",
                fontSize: "1.1rem",
              }}
            >
              {isSaving ? "Finalizing..." : "Finish & Save Workout"}
            </Button>
          </Container>
        </Box>
      </Box>
    </Box>
  );
}
