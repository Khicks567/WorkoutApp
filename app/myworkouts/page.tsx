"use client";

import {
  styled,
  Box,
  Container,
  MenuItem,
  FormControl,
  InputLabel,
  Select,
  SelectChangeEvent,
  Button,
  Card,
  CardHeader,
  CardContent,
  CardActions,
  Collapse,
  Avatar,
  IconButton,
  Typography,
  Divider,
  CircularProgress,
  Snackbar,
  Alert,
  Slide,
  Paper,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
} from "@mui/material";
import Grid from "@mui/material/Grid";
import { red, blue, green, orange, grey } from "@mui/material/colors";
import FavoriteBorderIcon from "@mui/icons-material/FavoriteBorder";
import FavoriteIcon from "@mui/icons-material/Favorite";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import EditIcon from "@mui/icons-material/Edit";
import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import Icon from "@mdi/react";

import {
  WeightliftingShow,
  YogaShow,
  RunningShow,
  ExerciseProps,
} from "../components/ExeriseShow";

import {
  mdiOpenInApp,
  mdiShoeSneaker,
  mdiYoga,
  mdiWeightLifter,
  mdiDumbbell,
  mdiHelpCircle,
} from "@mdi/js";

const MODALITY_COMPONENTS: Record<string, React.FC<ExerciseProps>> = {
  "Cardiovascular (Aerobic) Exercise": RunningShow,
  "Flexibility and Mobility": YogaShow,
  "Strength & Resistance Training (Anaerobic)": WeightliftingShow,
  "High-Intensity & Functional Training": WeightliftingShow,
};

const MODALITIES = [
  "All",
  "Cardiovascular (Aerobic) Exercise",
  "Strength & Resistance Training (Anaerobic)",
  "Flexibility and Mobility",
  "High-Intensity & Functional Training",
];

const ExpandMore = styled((props: any) => {
  const { expand, ...other } = props;
  return <IconButton {...other} />;
})(({ theme, expand }) => ({
  marginLeft: "auto",
  transform: !expand ? "rotate(0deg)" : "rotate(180deg)",
  transition: theme.transitions.create("transform", {
    duration: theme.transitions.duration.shortest,
  }),
}));

export default function CreatedWorkoutsPage() {
  const [workouts, setWorkouts] = useState<any[]>([]);
  const [likedIds, setLikedIds] = useState<string[]>([]);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [selectedModality, setSelectedModality] = useState<string>("All");
  const [loading, setLoading] = useState(true);

  // Modal & Notification State
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [workoutToDelete, setWorkoutToDelete] = useState<string | null>(null);
  const [notification, setNotification] = useState({
    open: false,
    message: "",
    severity: "success" as "success" | "error",
  });

  // --- UI RECOVERY LOGIC (The Mobile Freeze Fix) ---
  const forceUIRecovery = useCallback(() => {
    if (typeof document !== "undefined") {
      document.body.style.overflow = "visible";
      document.body.style.pointerEvents = "auto";
      document.body.style.touchAction = "auto";
      document.documentElement.style.overflow = "visible";
      document.body.style.paddingRight = "0px";
    }
  }, []);

  // Listen for and clear any "Ghost" backdrop layers left in the DOM
  useEffect(() => {
    const handleGlobalClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (
        target.classList?.contains("MuiBackdrop-root") ||
        target.classList?.contains("MuiDialog-container")
      ) {
        forceUIRecovery();
      }
    };
    window.addEventListener("click", handleGlobalClick);
    return () => window.removeEventListener("click", handleGlobalClick);
  }, [forceUIRecovery]);

  useEffect(() => {
    if (!deleteDialogOpen) forceUIRecovery();
  }, [deleteDialogOpen, forceUIRecovery]);

  // --- DATA LOADING ---
  const fetchUserWorkouts = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/profile");
      if (res.ok) {
        const data = await res.json();
        setWorkouts(data.createdWorkouts || []);
        setLikedIds(data.likedWorkouts.map((w: any) => w._id || w));
      }
    } catch (err) {
      console.error("Fetch error:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUserWorkouts();
  }, [fetchUserWorkouts]);

  // --- HANDLERS ---
  const handleToggleFavorite = async (workoutId: string) => {
    const wasLiked = likedIds.includes(workoutId);
    setLikedIds((prev) =>
      wasLiked ? prev.filter((id) => id !== workoutId) : [...prev, workoutId],
    );

    try {
      const res = await fetch("/api/likedworkouts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ workoutId }),
      });
      if (res.ok) {
        const data = await res.json();
        setNotification({
          open: true,
          message: data.isLiked
            ? "Added to favorites!"
            : "Removed from favorites.",
          severity: "success",
        });
      }
    } catch (err) {
      console.error("Like error:", err);
    }
  };

  const handleOpenDeleteDialog = (id: string) => {
    setWorkoutToDelete(id);
    setDeleteDialogOpen(true);
  };

  const confirmDelete = async () => {
    if (!workoutToDelete) return;
    try {
      const res = await fetch(`/api/addWorkouts?id=${workoutToDelete}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setWorkouts((prev) => prev.filter((w) => w._id !== workoutToDelete));
        setNotification({
          open: true,
          message: "Workout deleted successfully.",
          severity: "success",
        });
      }
    } finally {
      setDeleteDialogOpen(false);
      setWorkoutToDelete(null);
      forceUIRecovery();
    }
  };

  const getModalityStyles = (modality: string) => {
    switch (modality) {
      case "Cardiovascular (Aerobic) Exercise":
        return { icon: mdiShoeSneaker, color: blue[500] };
      case "Flexibility and Mobility":
        return { icon: mdiYoga, color: green[500] };
      case "High-Intensity & Functional Training":
        return { icon: mdiWeightLifter, color: orange[500] };
      case "Strength & Resistance Training (Anaerobic)":
        return { icon: mdiDumbbell, color: red[500] };
      default:
        return { icon: mdiHelpCircle, color: grey[500] };
    }
  };

  const filteredWorkouts =
    selectedModality === "All"
      ? workouts
      : workouts.filter((w) => w.modality === selectedModality);

  if (loading) {
    return (
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          mt: 20,
          gap: 2,
        }}
      >
        <CircularProgress size={60} />
        <Typography color="text.secondary">Loading your library...</Typography>
      </Box>
    );
  }

  return (
    <Container sx={{ py: 4, mt: 8 }}>
      <Snackbar
        open={notification.open}
        autoHideDuration={3000}
        onClose={() => setNotification({ ...notification, open: false })}
        anchorOrigin={{ vertical: "top", horizontal: "center" }}
        TransitionComponent={(props) => <Slide {...props} direction="down" />}
        sx={{ zIndex: 9999 }}
      >
        <Alert
          severity={notification.severity}
          variant="filled"
          sx={{ width: "100%", boxShadow: 3 }}
        >
          {notification.message}
        </Alert>
      </Snackbar>

      <Dialog
        open={deleteDialogOpen}
        onClose={() => setDeleteDialogOpen(false)}
        disableScrollLock={true}
      >
        <DialogTitle>Delete Workout?</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Are you sure you want to delete this workout? This action cannot be
            undone.
          </DialogContentText>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setDeleteDialogOpen(false)} color="inherit">
            Cancel
          </Button>
          <Button
            onClick={confirmDelete}
            color="error"
            variant="contained"
            autoFocus
          >
            Delete
          </Button>
        </DialogActions>
      </Dialog>

      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          mb: 4,
          flexWrap: "wrap",
          gap: 2,
        }}
      >
        <Typography variant="h4" sx={{ fontWeight: "800" }}>
          My Workouts
        </Typography>
        <FormControl sx={{ minWidth: 280 }}>
          <InputLabel>Filter by Modality</InputLabel>
          <Select
            value={selectedModality}
            label="Filter by Modality"
            onChange={(e: SelectChangeEvent) =>
              setSelectedModality(e.target.value)
            }
          >
            {MODALITIES.map((mod) => (
              <MenuItem key={mod} value={mod}>
                {mod}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      </Box>

      {filteredWorkouts.length === 0 ? (
        <Paper
          elevation={0}
          sx={{ p: 8, textAlign: "center", bgcolor: grey[50], borderRadius: 4 }}
        >
          <Typography variant="h6" color="text.secondary">
            No workouts found.
          </Typography>
          <Button
            component={Link}
            href="/createWorkouts"
            variant="contained"
            sx={{ mt: 2 }}
          >
            Create Your First Workout
          </Button>
        </Paper>
      ) : (
        <Grid container spacing={3}>
          {filteredWorkouts.map((workout) => {
            const { icon, color } = getModalityStyles(workout.modality);
            const ExerciseDisplay =
              MODALITY_COMPONENTS[workout.modality] || WeightliftingShow;
            const isLiked = likedIds.includes(workout._id);

            return (
              <Grid key={workout._id} size={{ xs: 12, sm: 6, md: 4 }}>
                <Card sx={{ height: "100%", borderRadius: 3, boxShadow: 3 }}>
                  <CardHeader
                    avatar={
                      <Avatar sx={{ bgcolor: color }}>
                        <Icon path={icon} size={1} color="white" />
                      </Avatar>
                    }
                    title={
                      <Typography sx={{ fontWeight: "bold" }}>
                        {workout.workoutTitle}
                      </Typography>
                    }
                    subheader={new Date(workout.date).toLocaleDateString()}
                  />
                  <CardContent sx={{ flexGrow: 1, pt: 0 }}>
                    <Box
                      sx={{
                        p: 1.5,
                        bgcolor: grey[50],
                        borderRadius: 2,
                        borderLeft: `4px solid ${color}`,
                      }}
                    >
                      <Typography variant="body2">
                        {workout.summary || "No summary provided."}
                      </Typography>
                    </Box>
                  </CardContent>
                  <Divider variant="middle" />
                  <CardActions disableSpacing>
                    <IconButton
                      onClick={() => handleToggleFavorite(workout._id)}
                      sx={{ color: isLiked ? red[500] : "inherit" }}
                    >
                      {isLiked ? <FavoriteIcon /> : <FavoriteBorderIcon />}
                    </IconButton>
                    <IconButton
                      component={Link}
                      href={`/editworkout/${workout._id}`}
                      sx={{ color: blue[600] }}
                    >
                      <EditIcon />
                    </IconButton>
                    <IconButton
                      onClick={() => handleOpenDeleteDialog(workout._id)}
                      color="error"
                    >
                      <DeleteOutlineIcon />
                    </IconButton>
                    <ExpandMore
                      expand={expandedId === workout._id}
                      onClick={() =>
                        setExpandedId(
                          expandedId === workout._id ? null : workout._id,
                        )
                      }
                    >
                      <ExpandMoreIcon />
                    </ExpandMore>
                  </CardActions>
                  <Collapse
                    in={expandedId === workout._id}
                    timeout="auto"
                    unmountOnExit
                  >
                    <CardContent sx={{ bgcolor: grey[50] }}>
                      {workout.exercises.map((ex: any, index: number) => (
                        <Box
                          key={index}
                          sx={{
                            mb: 1,
                            p: 1,
                            bgcolor: "white",
                            borderRadius: 1,
                          }}
                        >
                          <Typography
                            variant="body2"
                            sx={{ fontWeight: "bold" }}
                          >
                            {ex.name}
                          </Typography>
                          <ExerciseDisplay
                            sets={ex.sets}
                            reps={ex.reps}
                            rest={ex.rest}
                          />
                        </Box>
                      ))}
                    </CardContent>
                  </Collapse>
                </Card>
              </Grid>
            );
          })}
        </Grid>
      )}
    </Container>
  );
}
