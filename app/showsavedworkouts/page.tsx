"use client";

import { useEffect, useState } from "react";
import {
  Container,
  Typography,
  Paper,
  Box,
  CircularProgress,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Chip,
  Stack,
  Grid,
  IconButton,
  Snackbar,
  Alert,
  Slide,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  Button,
} from "@mui/material";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import CalendarTodayIcon from "@mui/icons-material/CalendarToday";
import HistoryIcon from "@mui/icons-material/History";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import { blue, grey, red, green, orange } from "@mui/material/colors";
import WeightHistoryCard from "../components/weightshistory";
import RunningHistoryCard from "../components/runninghistory";
import YogaHistoryCard from "../components/yogahistory";

export default function WorkoutHistory() {
  const [history, setHistory] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [notification, setNotification] = useState({
    open: false,
    message: "",
    severity: "success" as "success" | "error",
  });

  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedSessionId, setSelectedSessionId] = useState<string | null>(
    null,
  );
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const res = await fetch("/api/profile");
        const data = await res.json();
        if (!res.ok) throw new Error(data.message || "Failed to load profile");

        if (data.savedWorkouts) {
          const sorted = [...data.savedWorkouts].sort(
            (a, b) =>
              new Date(b.dateSaved).getTime() - new Date(a.dateSaved).getTime(),
          );
          setHistory(sorted);
        }
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchUserData();
  }, []);

  const handleOpenDeleteDialog = (sessionId: string) => {
    setSelectedSessionId(sessionId);
    setDeleteDialogOpen(true);
  };

  const handleCloseDeleteDialog = () => {
    setDeleteDialogOpen(false);
    setSelectedSessionId(null);
  };

  const handleConfirmDelete = async () => {
    if (!selectedSessionId) return;
    setIsDeleting(true);

    try {
      const res = await fetch(
        `/api/deletesavedworkouts?id=${selectedSessionId}`,
        {
          method: "DELETE",
        },
      );

      if (res.ok) {
        setHistory((prev) =>
          prev.filter((item) => item._id !== selectedSessionId),
        );
        setNotification({
          open: true,
          message: "Session successfully removed.",
          severity: "success",
        });
      } else {
        throw new Error("Failed to delete");
      }
    } catch (err) {
      setNotification({
        open: true,
        message: "Error deleting session. Please try again.",
        severity: "error",
      });
    } finally {
      setIsDeleting(false);
      handleCloseDeleteDialog();
    }
  };

  if (loading) {
    return (
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          mt: 20,
        }}
      >
        <CircularProgress size={60} thickness={4} />
        <Typography sx={{ mt: 2, fontWeight: "bold" }} color="text.secondary">
          Fetching your achievements...
        </Typography>
      </Box>
    );
  }

  return (
    <Container maxWidth="md" sx={{ py: 6 }}>
      {/*  ALERTS */}
      <Snackbar
        open={notification.open}
        autoHideDuration={4000}
        onClose={() => setNotification({ ...notification, open: false })}
        anchorOrigin={{ vertical: "top", horizontal: "center" }}
        TransitionComponent={(props) => <Slide {...props} direction="down" />}
      >
        <Alert
          onClose={() => setNotification({ ...notification, open: false })}
          severity={notification.severity}
          variant="filled"
          sx={{
            width: "100%",
            boxShadow: 6,
            borderRadius: 2,
            fontWeight: "bold",
          }}
        >
          {notification.message}
        </Alert>
      </Snackbar>

      <Box sx={{ mb: 5, textAlign: "center" }}>
        <Typography
          variant="h3"
          sx={{
            fontWeight: "800",
            mb: 1,
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            gap: 2,
          }}
        >
          <HistoryIcon fontSize="inherit" color="primary" /> Workout History
        </Typography>
        <Typography
          variant="body1"
          color="text.secondary"
          sx={{ fontWeight: 500 }}
        >
          Your journey, session by session.
        </Typography>
      </Box>

      {/* Summary*/}
      <Grid container spacing={3} sx={{ mb: 6 }}>
        {[
          {
            label: "Total Sessions",
            value: history.length,
            color: blue[50],
            textColor: blue[700],
            borderColor: blue[100],
          },
          {
            label: "Last Workout",
            value:
              history.length > 0
                ? new Date(history[0].dateSaved).toLocaleDateString()
                : "None yet",
            color: grey[100],
            textColor: grey[800],
            borderColor: grey[300],
          },
        ].map((stat, i) => (
          <Grid size={{ xs: 12, sm: 6 }} key={i}>
            <Paper
              elevation={0}
              sx={{
                p: 3,
                textAlign: "center",
                bgcolor: stat.color,
                borderRadius: 4,
                border: `1px solid ${stat.borderColor}`,
                transition: "transform 0.2s",
                "&:hover": { transform: "translateY(-4px)" },
              }}
            >
              <Typography
                variant="h4"
                sx={{ color: stat.textColor, fontWeight: "800" }}
              >
                {stat.value}
              </Typography>
              <Typography
                variant="overline"
                sx={{ fontWeight: "800", letterSpacing: 1.2 }}
              >
                {stat.label}
              </Typography>
            </Paper>
          </Grid>
        ))}
      </Grid>

      {history.length === 0 ? (
        <Paper
          variant="outlined"
          sx={{
            p: 10,
            textAlign: "center",
            borderRadius: 4,
            borderStyle: "dashed",
            bgcolor: grey[50],
          }}
        >
          <Typography
            color="text.secondary"
            variant="h6"
            sx={{ fontWeight: "bold" }}
          >
            No sessions logged yet.
          </Typography>
        </Paper>
      ) : (
        history.map((session, index) => {
          const modality = session.workoutId?.modality;
          const modalityColors: Record<string, string> = {
            "Cardiovascular (Aerobic) Exercise": blue[500],
            "Flexibility and Mobility": green[500],
            "Strength & Resistance Training (Anaerobic)": orange[700],
            "High-Intensity & Functional Training": red[700],
          };
          const statusColor = modalityColors[modality] || grey[400];

          return (
            <Paper
              key={session._id || index}
              elevation={2}
              sx={{
                mb: 3,
                borderRadius: 3,
                overflow: "hidden",
                borderLeft: `6px solid ${statusColor}`,
                transition: "box-shadow 0.3s",
                "&:hover": { boxShadow: 6 },
              }}
            >
              <Accordion
                sx={{ boxShadow: "none", "&:before": { display: "none" } }}
              >
                <AccordionSummary
                  expandIcon={<ExpandMoreIcon />}
                  component="div"
                >
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      gap: 2,
                      width: "100%",
                      py: 1,
                    }}
                  >
                    <CalendarTodayIcon sx={{ color: statusColor }} />
                    <Box sx={{ flexGrow: 1 }}>
                      <Typography
                        variant="h6"
                        sx={{ fontWeight: "800", lineHeight: 1.2 }}
                      >
                        {session.workoutId?.workoutTitle || "Unnamed Session"}
                      </Typography>
                      <Typography
                        variant="caption"
                        color="text.secondary"
                        sx={{ fontWeight: 600 }}
                      >
                        {new Date(session.dateSaved).toLocaleDateString(
                          undefined,
                          {
                            weekday: "long",
                            year: "numeric",
                            month: "long",
                            day: "numeric",
                          },
                        )}
                      </Typography>
                    </Box>

                    <Stack direction="row" spacing={1} alignItems="center">
                      <Chip
                        label={modality || "General"}
                        size="small"
                        sx={{
                          fontWeight: "800",
                          color: "white",
                          bgcolor: statusColor,
                          display: { xs: "none", sm: "flex" },
                        }}
                      />
                      <IconButton
                        size="small"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleOpenDeleteDialog(session._id);
                        }}
                        sx={{
                          color: grey[400],
                          "&:hover": { color: red[500], bgcolor: red[50] },
                        }}
                      >
                        <DeleteOutlineIcon fontSize="small" />
                      </IconButton>
                    </Stack>
                  </Box>
                </AccordionSummary>

                <AccordionDetails
                  sx={{
                    bgcolor: grey[50],
                    borderTop: `1px solid ${grey[200]}`,
                    p: 3,
                  }}
                >
                  <Stack spacing={3}>
                    {session.loggedExercises.map((ex: any, exIdx: number) => {
                      if (modality === "Cardiovascular (Aerobic) Exercise")
                        return <RunningHistoryCard key={exIdx} exercise={ex} />;
                      if (modality === "Flexibility and Mobility")
                        return <YogaHistoryCard key={exIdx} exercise={ex} />;
                      return <WeightHistoryCard key={exIdx} exercise={ex} />;
                    })}
                  </Stack>
                </AccordionDetails>
              </Accordion>
            </Paper>
          );
        })
      )}

      {/* DELETE CONFIRMATION  */}
      <Dialog
        open={deleteDialogOpen}
        onClose={handleCloseDeleteDialog}
        PaperProps={{
          sx: { borderRadius: 3, width: "100%", maxWidth: "400px" },
        }}
      >
        <DialogTitle sx={{ fontWeight: "800", pb: 1 }}>
          Delete Session?
        </DialogTitle>
        <DialogContent>
          <DialogContentText>
            Are you sure you want to remove this workout? This action cannot be
            undone.
          </DialogContentText>
        </DialogContent>
        <DialogActions sx={{ p: 3, pt: 1 }}>
          <Button
            onClick={handleCloseDeleteDialog}
            sx={{ color: grey[600], fontWeight: "bold" }}
          >
            Cancel
          </Button>
          <Button
            onClick={handleConfirmDelete}
            variant="contained"
            color="error"
            disabled={isDeleting}
            sx={{ borderRadius: 2, fontWeight: "bold", px: 4 }}
          >
            {isDeleting ? (
              <CircularProgress size={20} color="inherit" />
            ) : (
              "Delete"
            )}
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
}
