"use client";

import { useState, useRef } from "react";
import {
  Box,
  Typography,
  Paper,
  Stack,
  Button,
  Container,
  Snackbar,
  Alert,
  Slide,
  Chip,
  Collapse,
  LinearProgress,
  IconButton,
} from "@mui/material";
import Timer from "@/app/components/timer";
import { grey, green, teal } from "@mui/material/colors";
import SaveIcon from "@mui/icons-material/Save";
import SelfImprovementIcon from "@mui/icons-material/SelfImprovement";
import TimerIcon from "@mui/icons-material/Timer";
import PlayCircleFilledIcon from "@mui/icons-material/PlayCircleFilled";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import KeyboardArrowUpIcon from "@mui/icons-material/KeyboardArrowUp";
import { useRouter } from "next/navigation";

export default function Showyoga({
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

  const renderVideoPlayer = (url: string, source: string) => {
    const isYoutube = url.includes("youtube.com") || url.includes("youtu.be");

    return (
      <Box sx={{ position: "relative", pt: "56.25%", width: "100%", mb: 2 }}>
        {source === "upload" || !isYoutube ? (
          <video
            controls
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              width: "100%",
              height: "100%",
              borderRadius: "12px",
            }}
          >
            <source src={url} type="video/mp4" />
          </video>
        ) : (
          <iframe
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              width: "100%",
              height: "100%",
              borderRadius: "12px",
            }}
            src={`https://www.youtube.com/embed/${url.split("v=")[1]?.split("&")[0] || url.split("/").pop()}`}
            title="Yoga Demo"
            frameBorder="0"
            allowFullScreen
          />
        )}
      </Box>
    );
  };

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
          message: "Session saved. Namaste.",
          severity: "success",
        });
        setTimeout(() => router.push("/showsavedworkouts"), 1500);
      }
    } catch (error) {
      setNotification({
        open: true,
        message: "Save failed.",
        severity: "error",
      });
    }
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

  if (!exercises || exercises.length === 0) return null;

  return (
    <Box
      sx={{ bgcolor: "#F9FBFA", minHeight: "100vh" }}
      onMouseMove={handleMouseMove}
      onTouchMove={handleMouseMove}
      onMouseUp={() => setIsDragging(false)}
      onTouchEnd={() => setIsDragging(false)}
    >
      {/* MOBILE HEADER */}
      <Box
        sx={{
          position: "sticky",
          top: 0,
          zIndex: 2000,
          bgcolor: "white",
          px: 2,
          pt: 2,
          pb: 1,
          borderBottom: "1px solid #edf2f0",
        }}
      >
        <Stack
          direction="row"
          alignItems="center"
          justifyContent="space-between"
          sx={{ mb: 1 }}
        >
          <Stack direction="row" alignItems="center" spacing={1}>
            <SelfImprovementIcon sx={{ color: green[600] }} />
            <Typography
              variant="subtitle1"
              sx={{ fontWeight: 800, color: grey[900] }}
            >
              Yoga Flow
            </Typography>
          </Stack>
          <Chip
            label={`${exercises.length} Poses`}
            size="small"
            sx={{ fontWeight: 700, bgcolor: green[50], color: green[800] }}
          />
        </Stack>
        <LinearProgress
          variant="determinate"
          value={40}
          sx={{
            height: 6,
            borderRadius: 3,
            bgcolor: green[50],
            "& .MuiLinearProgress-bar": { bgcolor: green[500] },
          }}
        />
      </Box>

      {/* FLOATING TIMER HUD */}
      <Box
        onMouseDown={handleMouseDown}
        onTouchStart={handleMouseDown}
        sx={{
          position: "fixed",
          bottom: 100,
          right: 16,
          zIndex: 3000,
          cursor: isDragging ? "grabbing" : "grab",
          transform: `translate(${position.x}px, ${position.y}px)`,
          touchAction: "none",
        }}
      >
        <Paper
          elevation={10}
          sx={{
            borderRadius: 4,
            overflow: "hidden",
            border: `1.5px solid ${grey[300]}`,
          }}
        >
          <Box sx={{ bgcolor: green[600], height: 6 }} />
          <Box sx={{ p: 1.5, textAlign: "center", bgcolor: "white" }}>
            <Timer />
          </Box>
        </Paper>
      </Box>

      <Container maxWidth="sm" sx={{ pt: 3, pb: 20 }}>
        {exercises.map((exercise, index) => (
          <Paper
            key={index}
            elevation={0}
            sx={{
              borderRadius: 5,
              p: 2.5,
              mb: 3,
              border: "1px solid #E8EAE9",
              background: "linear-gradient(to bottom, #ffffff, #fcfdfc)",
            }}
          >
            <Stack
              direction="row"
              justifyContent="space-between"
              alignItems="flex-start"
              sx={{ mb: 1.5 }}
            >
              <Box>
                <Typography
                  variant="caption"
                  sx={{
                    color: green[600],
                    fontWeight: 800,
                    textTransform: "uppercase",
                    letterSpacing: 1,
                  }}
                >
                  Pose {index + 1}
                </Typography>
                <Typography
                  variant="h6"
                  sx={{ fontWeight: 900, color: grey[900], lineHeight: 1.2 }}
                >
                  {exercise.name}
                </Typography>
              </Box>

              {exercise.videoUrl && (
                <IconButton
                  onClick={() =>
                    setExpandedVideo(expandedVideo === index ? null : index)
                  }
                  sx={{
                    bgcolor: expandedVideo === index ? green[50] : grey[50],
                  }}
                >
                  {expandedVideo === index ? (
                    <KeyboardArrowUpIcon />
                  ) : (
                    <PlayCircleFilledIcon sx={{ color: green[600] }} />
                  )}
                </IconButton>
              )}
            </Stack>

            <Collapse in={expandedVideo === index}>
              {exercise.videoUrl &&
                renderVideoPlayer(exercise.videoUrl, exercise.videoSource)}
            </Collapse>

            <Stack direction="row" spacing={1} sx={{ mb: 2 }}>
              <Chip
                icon={<TimerIcon style={{ fontSize: 16 }} />}
                label={`${exercise.reps}s`}
                sx={{ fontWeight: 700, height: 28 }}
              />
              <Chip
                label={`${exercise.sets} Sets`}
                variant="outlined"
                sx={{ fontWeight: 700, height: 28 }}
              />
            </Stack>

            {exercise.notes && (
              <Box
                sx={{
                  p: 2,
                  bgcolor: "#f1f4f2",
                  borderRadius: 3,
                  borderLeft: `4px solid ${green[300]}`,
                }}
              >
                <Typography
                  variant="body2"
                  sx={{
                    color: grey[700],
                    fontStyle: "italic",
                    lineHeight: 1.5,
                  }}
                >
                  {exercise.notes}
                </Typography>
              </Box>
            )}
          </Paper>
        ))}
      </Container>

      {/* FOOTER ACTION */}
      <Box
        sx={{
          position: "fixed",
          bottom: 0,
          left: 0,
          right: 0,
          p: 2,
          bgcolor: "rgba(255,255,255,0.9)",
          backdropFilter: "blur(10px)",
          borderTop: "1px solid #eee",
          zIndex: 2500,
        }}
      >
        <Container maxWidth="sm">
          <Button
            fullWidth
            variant="contained"
            size="large"
            onClick={handleSaveWorkout}
            startIcon={<SaveIcon />}
            sx={{
              py: 1.8,
              borderRadius: 4,
              fontWeight: 900,
              fontSize: "1rem",
              bgcolor: green[700],
              boxShadow: `0 8px 20px ${green[200]}`,
              "&:hover": { bgcolor: green[800] },
            }}
          >
            Complete Session
          </Button>
        </Container>
      </Box>

      <Snackbar
        open={notification.open}
        autoHideDuration={3000}
        onClose={() => setNotification({ ...notification, open: false })}
        anchorOrigin={{ vertical: "top", horizontal: "center" }}
      >
        <Alert
          severity={notification.severity}
          variant="filled"
          sx={{ width: "100%", borderRadius: 3 }}
        >
          {notification.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}
