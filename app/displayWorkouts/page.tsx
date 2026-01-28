"use client";

import {
  styled,
  Box,
  Container,
  Grid,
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
  Rating,
  Snackbar,
  Alert,
  Slide,
  Paper,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  CircularProgress,
} from "@mui/material";
import { red, blue, green, orange, grey } from "@mui/material/colors";
import FavoriteBorderIcon from "@mui/icons-material/FavoriteBorder";
import FavoriteIcon from "@mui/icons-material/Favorite";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import { useState, useEffect } from "react";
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

export default function DisplayWorkouts() {
  const [workouts, setWorkouts] = useState<any[]>([]);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [selectedModality, setSelectedModality] = useState<string>("All");
  const [likedIds, setLikedIds] = useState<string[]>([]);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [workoutToDelete, setWorkoutToDelete] = useState<string | null>(null);

  const [notification, setNotification] = useState({
    open: false,
    message: "",
    severity: "success" as "success" | "error",
  });

  // Fetches both workouts and user session data in parallel
  const loadInitialData = async () => {
    setLoading(true);
    try {
      const [workoutsRes, sessionRes] = await Promise.all([
        fetch("/api/fecthWorkouts"),
        fetch("/api/me"),
      ]);

      if (workoutsRes.ok) {
        const workoutData = await workoutsRes.json();
        setWorkouts(workoutData);
      }

      if (sessionRes.ok) {
        const sessionData = await sessionRes.json();
        setCurrentUserId(sessionData.userId);
        // CRITICAL FIX: Populate likedIds from the database
        setLikedIds(sessionData.likedWorkouts || []);
      }
    } catch (err) {
      console.error("Initialization error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadInitialData();
  }, []);

  const handleToggleFavorite = async (workoutId: string) => {
    const wasLiked = likedIds.includes(workoutId);

    // Optimistic Update: Change heart color immediately
    setLikedIds((prev) =>
      wasLiked ? prev.filter((id) => id !== workoutId) : [...prev, workoutId],
    );

    try {
      const res = await fetch("/api/likedworkouts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ workoutId }),
      });

      if (!res.ok) throw new Error("Server error");
      const data = await res.json();

      // Sync with server response
      setLikedIds((prev) =>
        data.isLiked
          ? [...new Set([...prev, workoutId])]
          : prev.filter((id) => id !== workoutId),
      );

      setNotification({
        open: true,
        message: data.isLiked ? "Added to favorites" : "Removed from favorites",
        severity: "success",
      });
    } catch (err) {
      setLikedIds((prev) =>
        wasLiked ? [...prev, workoutId] : prev.filter((id) => id !== workoutId),
      );
      setNotification({
        open: true,
        message: "Failed to update favorites.",
        severity: "error",
      });
    }
  };

  const openDeleteConfirm = (id: string) => {
    setWorkoutToDelete(id);
    setDeleteDialogOpen(true);
  };

  const handleDelete = async () => {
    if (!workoutToDelete) return;
    try {
      const res = await fetch(`/api/addWorkouts?id=${workoutToDelete}`, {
        method: "DELETE",
      });
      if (res.ok) {
        const response = await fetch("/api/fecthWorkouts");
        const data = await response.json();
        setWorkouts(data);

        setNotification({
          open: true,
          message: "Workout deleted successfully.",
          severity: "success",
        });
      }
    } catch (err) {
      setNotification({
        open: true,
        message: "Failed to delete workout.",
        severity: "error",
      });
    } finally {
      setDeleteDialogOpen(false);
      setWorkoutToDelete(null);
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
          justifyContent: "center",
          alignItems: "center",
          height: "80vh",
        }}
      >
        <CircularProgress color="primary" />
      </Box>
    );
  }

  return (
    <Container sx={{ py: 4 }}>
      {/* NOTIFICATIONS */}
      <Snackbar
        open={notification.open}
        autoHideDuration={3000}
        onClose={() => setNotification({ ...notification, open: false })}
        anchorOrigin={{ vertical: "top", horizontal: "center" }}
        TransitionComponent={(props) => <Slide {...props} direction="down" />}
      >
        <Alert
          severity={notification.severity}
          variant="filled"
          sx={{ width: "100%", boxShadow: 3 }}
        >
          {notification.message}
        </Alert>
      </Snackbar>

      {/* DELETE CONFIRMATION */}
      <Dialog
        open={deleteDialogOpen}
        onClose={() => setDeleteDialogOpen(false)}
        aria-labelledby="delete-dialog-title"
        aria-describedby="delete-dialog-description"
        PaperProps={{ sx: { borderRadius: 3, p: 1 } }}
      >
        <DialogTitle id="delete-dialog-title" sx={{ fontWeight: "bold" }}>
          Delete Workout?
        </DialogTitle>
        <DialogContent>
          <DialogContentText id="delete-dialog-description">
            This action cannot be undone. Are you sure you want to permanently
            delete this workout from your history?
          </DialogContentText>
        </DialogContent>
        <DialogActions sx={{ pb: 2, px: 3 }}>
          <Button onClick={() => setDeleteDialogOpen(false)} color="inherit">
            Cancel
          </Button>
          <Button
            onClick={handleDelete}
            color="error"
            variant="contained"
            autoFocus
            sx={{ borderRadius: 2 }}
          >
            Delete Workout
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
        <Typography variant="h4" sx={{ fontWeight: "bold" }}>
          {selectedModality === "All" ? "Workout History" : selectedModality}
        </Typography>

        <FormControl sx={{ minWidth: 280 }}>
          <InputLabel id="modality-filter-label">Filter by Modality</InputLabel>
          <Select
            labelId="modality-filter-label"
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
          sx={{ p: 6, textAlign: "center", borderRadius: 4, bgcolor: grey[50] }}
        >
          <Typography variant="h6" color="text.secondary">
            No workouts found for this category.
          </Typography>
          <Button
            component={Link}
            href="/createworkout"
            sx={{ mt: 2 }}
            variant="outlined"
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
            const isOwner = currentUserId === String(workout.createdBy);

            return (
              <Grid key={workout._id} size={{ xs: 12, sm: 6, md: 4 }}>
                <Card
                  sx={{
                    height: "100%",
                    display: "flex",
                    flexDirection: "column",
                    borderRadius: 3,
                    boxShadow: 3,
                    transition: "transform 0.2s, box-shadow 0.2s",
                    "&:hover": {
                      transform: "translateY(-4px)",
                      boxShadow: 6,
                    },
                  }}
                >
                  <CardHeader
                    avatar={
                      <Avatar sx={{ bgcolor: color, boxShadow: 1 }}>
                        <Icon path={icon} size={1} color="white" />
                      </Avatar>
                    }
                    action={
                      <IconButton
                        component={Link}
                        href={`/showworkouts/${workout._id}`}
                        title="Start Workout"
                      >
                        <Icon path={mdiOpenInApp} size={1} color={blue[700]} />
                      </IconButton>
                    }
                    title={
                      <Typography
                        variant="h6"
                        sx={{
                          fontSize: "1.05rem",
                          fontWeight: "bold",
                          lineHeight: 1.2,
                        }}
                      >
                        {workout.workoutTitle}
                      </Typography>
                    }
                    subheader={new Date(workout.date).toLocaleDateString(
                      undefined,
                      {
                        year: "numeric",
                        month: "short",
                        day: "numeric",
                      },
                    )}
                  />

                  <CardContent sx={{ flexGrow: 1, pt: 0 }}>
                    <Box
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        mb: 1.5,
                        gap: 1,
                      }}
                    >
                      <Rating
                        value={workout.averageRating || 0}
                        precision={0.5}
                        readOnly
                        size="small"
                      />
                      <Typography
                        variant="body2"
                        color="text.secondary"
                        fontWeight="bold"
                      >
                        {workout.averageRating
                          ? workout.averageRating.toFixed(1)
                          : "0.0"}
                      </Typography>
                      <Typography variant="caption" color="text.disabled">
                        ({workout.numReviews || 0})
                      </Typography>
                    </Box>

                    <Typography
                      variant="caption"
                      sx={{
                        fontWeight: "800",
                        color: color,
                        textTransform: "uppercase",
                        letterSpacing: 1,
                        display: "block",
                        mb: 1,
                      }}
                    >
                      {workout.modality.split(" (")[0]}
                    </Typography>

                    <Box
                      sx={{
                        p: 1.5,
                        bgcolor: grey[50],
                        borderRadius: 2,
                        borderLeft: `4px solid ${color}`,
                        minHeight: "60px",
                      }}
                    >
                      <Typography
                        variant="body2"
                        color="text.primary"
                        sx={{
                          display: "-webkit-box",
                          WebkitLineClamp: 3,
                          WebkitBoxOrient: "vertical",
                          overflow: "hidden",
                        }}
                      >
                        {workout.summary || "No description provided."}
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

                    {isOwner && (
                      <IconButton
                        onClick={() => openDeleteConfirm(workout._id)}
                        color="error"
                        size="small"
                      >
                        <DeleteOutlineIcon fontSize="small" />
                      </IconButton>
                    )}

                    <ExpandMore
                      expand={expandedId === workout._id}
                      onClick={() =>
                        setExpandedId(
                          expandedId === workout._id ? null : workout._id,
                        )
                      }
                      aria-label="show more"
                    >
                      <ExpandMoreIcon />
                    </ExpandMore>
                  </CardActions>

                  <Collapse
                    in={expandedId === workout._id}
                    timeout="auto"
                    unmountOnExit
                  >
                    <CardContent
                      sx={{
                        bgcolor: grey[50],
                        borderTop: `1px solid ${grey[200]}`,
                      }}
                    >
                      <Typography
                        variant="subtitle2"
                        sx={{
                          mb: 2,
                          fontWeight: "bold",
                          color: color,
                          textTransform: "uppercase",
                        }}
                      >
                        Exercise List ({workout.exercises.length})
                      </Typography>
                      {workout.exercises.map((ex: any, index: number) => (
                        <Box
                          key={index}
                          sx={{
                            mb: 1.5,
                            p: 2,
                            bgcolor: "white",
                            borderRadius: 2,
                            boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
                          }}
                        >
                          <Typography
                            variant="body2"
                            sx={{ fontWeight: "bold", mb: 0.5 }}
                          >
                            {index + 1}. {ex.name}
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
