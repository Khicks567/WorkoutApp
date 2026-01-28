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
  CircularProgress,
  Snackbar,
  Alert,
  Slide,
  Paper,
} from "@mui/material";
import { red, blue, green, orange, grey } from "@mui/material/colors";
import FavoriteIcon from "@mui/icons-material/Favorite";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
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

export default function LikedWorkoutsPage() {
  const [likedWorkouts, setLikedWorkouts] = useState<any[]>([]);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [selectedModality, setSelectedModality] = useState<string>("All");
  const [loading, setLoading] = useState(true);

  const [notification, setNotification] = useState({
    open: false,
    message: "",
    severity: "success" as "success" | "error",
  });

  const fetchLikedWorkouts = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/profile");
      if (res.ok) {
        const data = await res.json();
        setLikedWorkouts(data.likedWorkouts || []);
      }
    } catch (err) {
      console.error("Failed to fetch liked workouts", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLikedWorkouts();
  }, []);

  const handleUnlike = async (workoutId: string) => {
    try {
      const res = await fetch("/api/likedworkouts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ workoutId }),
      });

      if (res.ok) {
        setLikedWorkouts((prev) => prev.filter((w) => w._id !== workoutId));
        setNotification({
          open: true,
          message: "Removed from favorites.",
          severity: "success",
        });
      }
    } catch (err) {
      setNotification({
        open: true,
        message: "Failed to update favorites.",
        severity: "error",
      });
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
      ? likedWorkouts
      : likedWorkouts.filter((w) => w.modality === selectedModality);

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
        <Typography color="text.secondary">
          Fetching your favorites...
        </Typography>
      </Box>
    );
  }

  return (
    <Container sx={{ py: 4, mt: 4 }}>
      {/* Notifications */}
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
          Liked Workouts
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
          <Typography variant="h6" color="text.secondary" gutterBottom>
            {selectedModality === "All"
              ? "Your favorites list is empty."
              : `No liked workouts found for ${selectedModality}.`}
          </Typography>
          <Button
            component={Link}
            href="/displayWorkouts"
            variant="outlined"
            sx={{ mt: 2, fontWeight: "bold" }}
          >
            Find Workouts to Like
          </Button>
        </Paper>
      ) : (
        <Grid container spacing={3}>
          {filteredWorkouts.map((workout) => {
            const { icon, color } = getModalityStyles(workout.modality);
            const ExerciseDisplay =
              MODALITY_COMPONENTS[workout.modality] || WeightliftingShow;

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
                        title="View Details"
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
                    subheader={new Date(workout.date).toLocaleDateString()}
                  />

                  <CardContent sx={{ flexGrow: 1, pt: 0 }}>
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
                      {workout.modality}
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
                        {workout.summary || "No summary provided."}
                      </Typography>
                    </Box>
                  </CardContent>

                  <Divider variant="middle" />

                  <CardActions disableSpacing>
                    <IconButton
                      onClick={() => handleUnlike(workout._id)}
                      sx={{ color: red[500] }}
                      title="Remove from Liked"
                    >
                      <FavoriteIcon />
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
                        Exercises ({workout.exercises.length})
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
