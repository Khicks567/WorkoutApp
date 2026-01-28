"use client";
import React, { useEffect, useState } from "react";
import {
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Typography,
  Box,
  List,
  ListItem,
  ListItemText,
  Chip,
  Divider,
  Dialog,
  DialogTitle,
  DialogActions,
  Button,
  IconButton,
  Tooltip,
  Snackbar,
  Alert,
  Slide,
} from "@mui/material";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";
import CloseIcon from "@mui/icons-material/Close";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import WhatshotIcon from "@mui/icons-material/Whatshot";

interface DisplaymealsProps {
  refreshTrigger: number;
}

export default function Displaymeals({ refreshTrigger }: DisplaymealsProps) {
  const [history, setHistory] = useState<any[]>([]);
  const [selectedImg, setSelectedImg] = useState<string | null>(null);

  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [notification, setNotification] = useState({
    open: false,
    message: "",
    severity: "success" as "success" | "error",
  });

  const fetchHistory = async () => {
    try {
      const res = await fetch("/api/mealhistory");
      if (res.ok) {
        const data = await res.json();
        setHistory(data);
      }
    } catch (error) {
      console.error("Fetch history error:", error);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, [refreshTrigger]);

  const confirmDelete = async () => {
    if (!deleteId) return;

    try {
      const res = await fetch(`/api/mealhistory?id=${deleteId}`, {
        method: "DELETE",
      });

      if (res.ok) {
        setNotification({
          open: true,
          message: "Log deleted successfully",
          severity: "success",
        });
        fetchHistory();
      } else {
        setNotification({
          open: true,
          message: "Failed to delete log",
          severity: "error",
        });
      }
    } catch (error) {
      setNotification({
        open: true,
        message: "An error occurred",
        severity: "error",
      });
    } finally {
      setDeleteId(null);
    }
  };

  const groupedHistory = history.reduce((acc: any, log: any) => {
    const dateKey = new Date(log.date).toLocaleDateString("en-US", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });

    if (!acc[dateKey]) {
      acc[dateKey] = {
        date: dateKey,
        totalDayNetCalories: 0,
        appliedLimit: log.appliedLimit,
        meals: [],
      };
    }

    acc[dateKey].totalDayNetCalories += log.totalCalories;
    acc[dateKey].meals.push(log);
    return acc;
  }, {});

  const dateGroups = Object.values(groupedHistory);

  return (
    <Box sx={{ mt: 6, width: "100%" }}>
      {/*  NOTIFICATION SNACKBAR */}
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

      <Typography variant="h5" fontWeight="bold" gutterBottom sx={{ mb: 3 }}>
        Your Daily History
      </Typography>

      {dateGroups.map((group: any) => {
        const isOverLimit = group.totalDayNetCalories > group.appliedLimit;

        return (
          <Accordion
            key={group.date}
            sx={{
              mb: 2,
              borderRadius: "8px !important",
              border: "1px solid #e0e0e0",
            }}
          >
            <AccordionSummary expandIcon={<ExpandMoreIcon />}>
              <Box
                sx={{
                  display: "flex",
                  justifyContent: "space-between",
                  width: "100%",
                  alignItems: "center",
                  pr: 2,
                }}
              >
                <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                  <CalendarMonthIcon color="primary" />
                  <Typography fontWeight="bold">{group.date}</Typography>
                </Box>
                <Box sx={{ display: "flex", gap: 2, alignItems: "center" }}>
                  <Typography variant="body2" fontWeight="bold">
                    Net: {group.totalDayNetCalories} / {group.appliedLimit} cal
                  </Typography>
                  <Chip
                    label={isOverLimit ? "Limit Exceeded" : "Goal Met"}
                    color={isOverLimit ? "error" : "success"}
                    size="small"
                  />
                </Box>
              </Box>
            </AccordionSummary>

            <AccordionDetails sx={{ bgcolor: "#fafafa" }}>
              {group.meals.map((meal: any, mIdx: number) => (
                <Box key={meal._id} sx={{ mb: 2 }}>
                  <Box
                    sx={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "flex-start",
                    }}
                  >
                    <Box>
                      <Typography
                        variant="subtitle2"
                        color="primary"
                        fontWeight="bold"
                      >
                        {meal.title}
                      </Typography>
                      {meal.caloriesBurnt > 0 && (
                        <Box
                          sx={{
                            display: "flex",
                            alignItems: "center",
                            gap: 0.5,
                            mt: 0.5,
                          }}
                        >
                          <WhatshotIcon
                            sx={{ fontSize: 16, color: "error.main" }}
                          />
                          <Typography
                            variant="caption"
                            fontWeight="bold"
                            sx={{ color: "error.main" }}
                          >
                            -{meal.caloriesBurnt} cal burnt
                          </Typography>
                        </Box>
                      )}
                    </Box>

                    <Tooltip title="Delete Meal Log">
                      <IconButton
                        size="small"
                        onClick={() => setDeleteId(meal._id)}
                        sx={{
                          color: "text.secondary",
                          "&:hover": { color: "error.main" },
                        }}
                      >
                        <DeleteOutlineIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  </Box>

                  <List disablePadding>
                    {meal.foods.map((food: any, fIdx: number) => (
                      <ListItem key={fIdx} sx={{ pl: 2, py: 0.5 }}>
                        <ListItemText
                          primary={food.foodName}
                          primaryTypographyProps={{ variant: "body2" }}
                          secondary={`${food.calories} cal`}
                        />
                        {food.image && (
                          <Box
                            component="img"
                            src={food.image}
                            onClick={() => setSelectedImg(food.image)}
                            sx={{
                              width: 40,
                              height: 40,
                              borderRadius: 1,
                              objectFit: "cover",
                              ml: 2,
                              cursor: "pointer",
                              transition: "transform 0.2s",
                              "&:hover": { transform: "scale(1.1)" },
                            }}
                          />
                        )}
                      </ListItem>
                    ))}
                  </List>
                  {mIdx < group.meals.length - 1 && <Divider sx={{ my: 2 }} />}
                </Box>
              ))}
            </AccordionDetails>
          </Accordion>
        );
      })}

      {/* --- DELETE CONFIRMATION --- */}
      <Dialog open={Boolean(deleteId)} onClose={() => setDeleteId(null)}>
        <DialogTitle sx={{ fontWeight: "bold" }}>Delete this log?</DialogTitle>
        <Box sx={{ p: 2, pt: 0 }}>
          <Typography variant="body2" color="text.secondary">
            This action cannot be undone. This will remove the meal and activity
            from your history.
          </Typography>
        </Box>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setDeleteId(null)} color="inherit">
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

      {/* --- IMAGE LIGHTBOX --- */}
      <Dialog
        open={Boolean(selectedImg)}
        onClose={() => setSelectedImg(null)}
        maxWidth="md"
      >
        <Box sx={{ position: "relative", p: 1 }}>
          <IconButton
            onClick={() => setSelectedImg(null)}
            sx={{
              position: "absolute",
              top: 10,
              right: 10,
              color: "white",
              bgcolor: "rgba(0,0,0,0.5)",
            }}
          >
            <CloseIcon />
          </IconButton>
          {selectedImg && (
            <Box
              component="img"
              src={selectedImg}
              sx={{
                maxWidth: "90vw",
                maxHeight: "80vh",
                borderRadius: 2,
                objectFit: "contain",
              }}
            />
          )}
        </Box>
      </Dialog>

      {dateGroups.length === 0 && (
        <Typography color="text.secondary" textAlign="center" sx={{ py: 4 }}>
          No logs found.
        </Typography>
      )}
    </Box>
  );
}
