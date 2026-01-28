"use client";

import { useState, useRef } from "react";
import { v4 as uuidv4 } from "uuid";

// MUI Imports
import {
  TextField,
  Button,
  Stack,
  Typography,
  Paper,
  Divider,
  IconButton,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Snackbar,
  Alert,
  Slide,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  CircularProgress,
  Box,
} from "@mui/material";
import DeleteForeverIcon from "@mui/icons-material/DeleteForever";
import VideoLibraryIcon from "@mui/icons-material/VideoLibrary";
import Workoutform from "../components/workoutform";
import Yogaform from "../components/yogaform";
import Runningform from "../components/runningform";
import {
  WeightliftingShow,
  YogaShow,
  RunningShow,
} from "../components/ExeriseShow";

export default function CreateWorkouts() {
  const EXERCISE_TYPES = [
    "Weightlifting",
    "Bodyweight",
    "Powerlifting",
    "Kettlebell Training",
    "Running/Walking",
    "Yoga",
    "Pilates",
    "Stretching",
    "HIIT",
    "CrossFit",
    "Circuit Training",
    "Balance Training",
  ];

  const MODALITIES = [
    "Cardiovascular (Aerobic) Exercise",
    "Strength & Resistance Training (Anaerobic)",
    "Flexibility and Mobility",
    "High-Intensity & Functional Training",
  ];

  // --- STATE ---
  const [title, setTitle] = useState("");
  const [modality, setModality] = useState("");
  const [itemName, setItemName] = useState("");
  const [type, setType] = useState("");
  const [sets, setSets] = useState(1);
  const [reps, setReps] = useState(1);
  const [rest, setRest] = useState(0);
  const [notes, setNotes] = useState("");
  const [summary, setSummary] = useState("");
  const [workoutList, setWorkoutList] = useState<any[]>([]);

  const [videoUrl, setVideoUrl] = useState("");
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [isUploadingMedia, setIsUploadingMedia] = useState(false);

  const [showError, setShowError] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [openConfirm, setOpenConfirm] = useState(false);
  const [notification, setNotification] = useState({
    open: false,
    message: "",
    severity: "success" as "success" | "error",
  });

  // --- Upload to Cloudinary ---
  const uploadToCloudinary = async (file: File) => {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("upload_preset", "workout_videos");

    const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;

    const res = await fetch(
      `https://api.cloudinary.com/v1_1/${cloudName}/video/upload`,
      {
        method: "POST",
        body: formData,
      },
    );

    if (!res.ok) {
      const errorData = await res.json();
      console.error("Cloudinary Error:", errorData);
      throw new Error(errorData.error?.message || "Upload failed");
    }

    return await res.json();
  };

  const handleAddExercise = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!itemName || !type || !modality) {
      setShowError(true);
      setNotification({
        open: true,
        message: "Fill required fields",
        severity: "error",
      });
      return;
    }

    let finalVideoUrl = videoUrl;
    let cloudinaryId = null;

    if (videoFile) {
      setIsUploadingMedia(true);
      try {
        const data = await uploadToCloudinary(videoFile);
        finalVideoUrl = data.secure_url;
        cloudinaryId = data.public_id;
      } catch (err) {
        setNotification({
          open: true,
          message: "Video upload failed",
          severity: "error",
        });
        setIsUploadingMedia(false);
        return;
      }
    }

    const newExercise = {
      name: itemName,
      type: type,
      sets: sets,
      reps: reps,
      rest: rest,
      notes: notes,
      videoUrl: finalVideoUrl,
      cloudinaryPublicId: cloudinaryId,
      videoSource: videoFile ? "upload" : videoUrl ? "external" : "none",
      frontendId: uuidv4(),
    };

    setWorkoutList([...workoutList, newExercise]);

    setItemName("");
    setReps(1);
    setSets(1);
    setRest(0);
    setNotes("");
    setVideoUrl("");
    setVideoFile(null);
    setIsUploadingMedia(false);
    setShowError(false);
  };

  const handleDeleteExercise = (idToDelete: string) => {
    setWorkoutList(workoutList.filter((ex) => ex.frontendId !== idToDelete));
  };

  const submitAllData = async () => {
    if (!title || !modality) {
      setShowError(true);
      return;
    }

    setIsSaving(true);
    const completeWorkout = {
      workoutTitle: title,
      modality: modality,
      exercises: workoutList,
      summary: summary,
    };

    try {
      const response = await fetch("/api/addWorkouts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(completeWorkout),
      });

      if (response.ok) {
        setNotification({
          open: true,
          message: "Workout saved!",
          severity: "success",
        });
        setTitle("");
        setModality("");
        setSummary("");
        setWorkoutList([]);
        setType("");
        setOpenConfirm(false);
      }
    } catch (error) {
      setNotification({
        open: true,
        message: "Error saving workout",
        severity: "error",
      });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Stack spacing={4} sx={{ p: 4, maxWidth: "600px", margin: "auto" }}>
      <Snackbar
        open={notification.open}
        autoHideDuration={3000}
        onClose={() => setNotification({ ...notification, open: false })}
        anchorOrigin={{ vertical: "top", horizontal: "center" }}
      >
        <Alert severity={notification.severity} variant="filled">
          {notification.message}
        </Alert>
      </Snackbar>

      <Typography variant="h4" fontWeight="bold">
        Workout Creator
      </Typography>

      {/* WORKOUT Data */}
      <Stack spacing={2}>
        <TextField
          label="Workout Title"
          variant="standard"
          value={title}
          onChange={(e) => {
            const value = e.target.value;
            const capitalized = value.charAt(0).toUpperCase() + value.slice(1);

            setTitle(capitalized);
          }}
          fullWidth
          error={showError && !title}
        />
        <FormControl
          fullWidth
          variant="standard"
          error={showError && !modality}
        >
          <InputLabel>Training Modality</InputLabel>
          <Select
            value={modality}
            onChange={(e) => setModality(e.target.value)}
          >
            {MODALITIES.map((mod) => (
              <MenuItem key={mod} value={mod}>
                {mod}
              </MenuItem>
            ))}
          </Select>
        </FormControl>

        {/*  WORKOUT DESCRIPTION */}
        <TextField
          label="Workout Description"
          placeholder="What is the focus of this session?"
          variant="outlined"
          multiline
          rows={3}
          value={summary}
          onChange={(e) => {
            const value = e.target.value;
            const capitalized = value.charAt(0).toUpperCase() + value.slice(1);
            setSummary(capitalized);
          }}
          fullWidth
        />
      </Stack>

      <Divider />

      {/* EXERCISE SELECTION */}
      <Stack spacing={2}>
        <FormControl fullWidth error={showError && !type}>
          <InputLabel>Exercise Type</InputLabel>
          <Select value={type} onChange={(e) => setType(e.target.value)}>
            {EXERCISE_TYPES.map((ex) => (
              <MenuItem key={ex} value={ex}>
                {ex}
              </MenuItem>
            ))}
          </Select>
        </FormControl>

        <TextField
          label="Exercise Name"
          value={itemName}
          onChange={(e) => {
            const value = e.target.value;
            const capitalized = value.charAt(0).toUpperCase() + value.slice(1);

            setItemName(capitalized);
          }}
          fullWidth
          error={showError && !itemName}
        />
      </Stack>

      {type && (
        <Box sx={{ position: "relative" }}>
          {["Yoga", "Stretching", "Pilates", "Balance Training"].includes(
            type,
          ) ? (
            <Yogaform
              {...{
                handleAddExercise,
                reps,
                setReps,
                sets,
                setSets,
                rest,
                setRest,
                notes,
                setNotes,
                videoUrl,
                setVideoUrl,
                videoFile,
                setVideoFile,
              }}
            />
          ) : type === "Running/Walking" ? (
            <Runningform
              {...{
                handleAddExercise,
                reps,
                setReps,
                sets,
                setSets,
                rest,
                setRest,
                notes,
                setNotes,
                videoUrl,
                setVideoUrl,
                videoFile,
                setVideoFile,
              }}
            />
          ) : (
            <Workoutform
              {...{
                handleAddExercise,
                reps,
                setReps,
                sets,
                setSets,
                rest,
                setRest,
                notes,
                setNotes,
                videoUrl,
                setVideoUrl,
                videoFile,
                setVideoFile,
              }}
            />
          )}

          {isUploadingMedia && (
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                mt: 2,
              }}
            >
              <CircularProgress size={24} sx={{ mr: 1 }} />
              <Typography variant="caption">
                Uploading demonstration video...
              </Typography>
            </Box>
          )}
        </Box>
      )}

      <Divider />

      {/* LIST PREVIEW */}
      <Typography variant="h6" fontWeight="bold">
        {title || "Routine Preview"}
      </Typography>
      <Stack spacing={2}>
        {workoutList.map((ex, index) => (
          <Paper
            key={ex.frontendId}
            elevation={3}
            sx={{ p: 2, position: "relative", borderRadius: 2 }}
          >
            <Stack direction="row" alignItems="center" spacing={1}>
              <Typography variant="subtitle1" fontWeight="bold">
                {index + 1}. {ex.name}
              </Typography>
              {ex.videoUrl && (
                <VideoLibraryIcon color="primary" fontSize="small" />
              )}
            </Stack>

            <Typography variant="caption" color="primary" fontWeight="bold">
              {ex.type.toUpperCase()}
            </Typography>
            <Divider sx={{ my: 1 }} />

            {["Yoga", "Stretching", "Pilates", "Balance Training"].includes(
              ex.type,
            ) ? (
              <YogaShow sets={ex.sets} reps={ex.reps} rest={ex.rest} />
            ) : ex.type === "Running/Walking" ? (
              <RunningShow sets={ex.sets} reps={ex.reps} rest={ex.rest} />
            ) : (
              <WeightliftingShow sets={ex.sets} reps={ex.reps} rest={ex.rest} />
            )}

            <IconButton
              sx={{ position: "absolute", top: 8, right: 8 }}
              onClick={() => handleDeleteExercise(ex.frontendId)}
            >
              <DeleteForeverIcon color="error" />
            </IconButton>
          </Paper>
        ))}
      </Stack>

      {workoutList.length > 0 && (
        <Button
          onClick={() => setOpenConfirm(true)}
          variant="contained"
          color="success"
          size="large"
          disabled={isSaving || isUploadingMedia}
        >
          {isSaving ? "Saving..." : "Save Routine"}
        </Button>
      )}

      {/* CONFIRMATION */}
      <Dialog open={openConfirm} onClose={() => setOpenConfirm(false)}>
        <DialogTitle>Finalize Workout?</DialogTitle>
        <DialogActions>
          <Button onClick={() => setOpenConfirm(false)}>Cancel</Button>
          <Button onClick={submitAllData} variant="contained" color="success">
            Confirm & Save
          </Button>
        </DialogActions>
      </Dialog>
    </Stack>
  );
}
