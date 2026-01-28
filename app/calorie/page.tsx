"use client";
import React, { useState, useEffect, useRef } from "react";
import {
  Box,
  Container,
  TextField,
  Button,
  Typography,
  Paper,
  IconButton,
  List,
  ListItem,
  ListItemText,
  Alert,
  Snackbar,
  CircularProgress,
  Divider,
  Slide,
} from "@mui/material";
import Grid from "@mui/material/Grid";
import DeleteIcon from "@mui/icons-material/Delete";
import AddIcon from "@mui/icons-material/Add";
import SaveIcon from "@mui/icons-material/Save";
import RestaurantMenuIcon from "@mui/icons-material/RestaurantMenu";
import CloudUploadIcon from "@mui/icons-material/CloudUpload";
import FitnessCenterIcon from "@mui/icons-material/FitnessCenter";
import Displaymeals from "../components/displaymeals";

export default function CalorieTrackerPage() {
  const [dailyLimit, setDailyLimit] = useState<number>(2000);
  const [mealTitle, setMealTitle] = useState("");
  const [burntCalories, setBurntCalories] = useState<number>(0);
  const [foods, setFoods] = useState<
    { foodName: string; calories: number; image: string }[]
  >([]);
  const [currentItem, setCurrentItem] = useState({
    foodName: "",
    calories: 0,
    image: "",
  });
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [notification, setNotification] = useState({
    open: false,
    message: "",
    severity: "success" as "success" | "error" | "warning" | "info",
  });

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const res = await fetch("/api/profile");
        const data = await res.json();
        if (data.dailyCalorieLimit) setDailyLimit(data.dailyCalorieLimit);
      } catch (err) {
        console.error("Failed to fetch user settings", err);
      }
    };
    fetchUserData();
  }, []);

  const handleUpdateLimit = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/updatelimit", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ dailyCalorieLimit: dailyLimit }),
      });
      if (res.ok) {
        setNotification({
          open: true,
          message: "Daily limit updated successfully!",
          severity: "success",
        });
        setRefreshTrigger((prev) => prev + 1);
      }
    } catch (err) {
      setNotification({
        open: true,
        message: "Update failed",
        severity: "error",
      });
    } finally {
      setLoading(false);
    }
  };

  const addFoodToLocalList = () => {
    if (!currentItem.foodName || currentItem.calories < 0) {
      setNotification({
        open: true,
        message: "Please enter a valid food name and calories.",
        severity: "warning",
      });
      return;
    }
    setFoods([...foods, currentItem]);
    setCurrentItem({ foodName: "", calories: 0, image: "" });
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleSaveMealLog = async () => {
    if (foods.length === 0 && burntCalories === 0) return;
    setLoading(true);
    try {
      const res = await fetch("/api/calorie", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: mealTitle || "Daily Log",
          foods,
          caloriesBurnt: burntCalories,
        }),
      });

      if (res.ok) {
        setNotification({
          open: true,
          message: "Activity and Meal logged!",
          severity: "success",
        });
        setFoods([]);
        setMealTitle("");
        setBurntCalories(0);
        setRefreshTrigger((prev) => prev + 1);
      }
    } catch (err) {
      setNotification({
        open: true,
        message: "Error saving to database",
        severity: "error",
      });
    } finally {
      setLoading(false);
    }
  };

  const foodTotal = foods.reduce((sum, item) => sum + item.calories, 0);
  const netTotal = foodTotal - burntCalories;

  return (
    <Container maxWidth="md" sx={{ py: 6 }}>
      {/* NOTIFICATION BOX */}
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
          sx={{ width: "100%", boxShadow: 6 }}
        >
          {notification.message}
        </Alert>
      </Snackbar>

      <Typography variant="h3" gutterBottom fontWeight="800" color="primary">
        Calorie Tracker
      </Typography>

      {/* Goal Section */}
      <Paper
        elevation={0}
        sx={{
          p: 3,
          mb: 4,
          borderRadius: 3,
          border: "1px solid #e0e0e0",
          bgcolor: "grey.50",
        }}
      >
        <Typography
          variant="h6"
          gutterBottom
          sx={{ display: "flex", alignItems: "center", gap: 1 }}
        >
          <RestaurantMenuIcon fontSize="small" /> Daily Calorie Goal
        </Typography>
        <Grid container spacing={2} alignItems="center">
          <Grid size={{ xs: 12, sm: 4 }}>
            <TextField
              fullWidth
              label="Cal Goal"
              type="number"
              value={dailyLimit}
              onChange={(e) => setDailyLimit(Number(e.target.value))}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 3 }}>
            <Button
              variant="contained"
              onClick={handleUpdateLimit}
              disabled={loading}
              startIcon={
                loading && <CircularProgress size={20} color="inherit" />
              }
            >
              Update Goal
            </Button>
          </Grid>
        </Grid>
      </Paper>

      {/* Logging Section */}
      <Paper elevation={4} sx={{ p: 4, borderRadius: 4 }}>
        <Typography variant="h5" fontWeight="bold" gutterBottom>
          Log Activity & Meals
        </Typography>
        <Grid container spacing={3} sx={{ mb: 2 }}>
          <Grid size={{ xs: 12, md: 7 }}>
            <TextField
              fullWidth
              variant="standard"
              label="Meal Title"
              value={mealTitle}
              onChange={(e) => {
                const value = e.target.value;
                const capitalized =
                  value.charAt(0).toUpperCase() + value.slice(1);
                setMealTitle(capitalized);
              }}
            />
          </Grid>
          <Grid size={{ xs: 12, md: 5 }}>
            <TextField
              fullWidth
              label="Calories Burnt"
              type="number"
              color="primary"
              value={burntCalories}
              onChange={(e) => setBurntCalories(Number(e.target.value))}
              slotProps={{
                input: {
                  startAdornment: (
                    <FitnessCenterIcon
                      sx={{ mr: 1, color: "text.secondary" }}
                    />
                  ),
                },
              }}
            />
          </Grid>
        </Grid>
        <Divider sx={{ my: 3 }} />
        {/* Food Inputs */}
        <Grid container spacing={2} sx={{ mb: 3 }} alignItems="center">
          <Grid size={{ xs: 12, md: 4 }}>
            <TextField
              fullWidth
              label="Food Name"
              value={currentItem.foodName}
              onChange={(e) => {
                const value = e.target.value;
                const capitalized =
                  value.charAt(0).toUpperCase() + value.slice(1);
                setCurrentItem({ ...currentItem, foodName: capitalized });
              }}
            />
          </Grid>
          <Grid size={{ xs: 6, md: 2 }}>
            <TextField
              fullWidth
              label="Cal"
              type="number"
              value={currentItem.calories}
              onChange={(e) =>
                setCurrentItem({
                  ...currentItem,
                  calories: Number(e.target.value),
                })
              }
            />
          </Grid>
          <Grid size={{ xs: 6, md: 4 }}>
            <input
              type="file"
              accept="image/*"
              hidden
              ref={fileInputRef}
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) {
                  const reader = new FileReader();
                  reader.onloadend = () =>
                    setCurrentItem({
                      ...currentItem,
                      image: reader.result as string,
                    });
                  reader.readAsDataURL(file);
                }
              }}
            />
            <Button
              fullWidth
              variant="outlined"
              startIcon={
                currentItem.image ? (
                  <Box
                    component="img"
                    src={currentItem.image}
                    sx={{ width: 20, height: 20, borderRadius: "50%" }}
                  />
                ) : (
                  <CloudUploadIcon />
                )
              }
              onClick={() => fileInputRef.current?.click()}
            >
              Photo
            </Button>
          </Grid>
          <Grid size={{ xs: 12, md: 2 }}>
            <Button
              variant="contained"
              fullWidth
              sx={{ height: "56px" }}
              onClick={addFoodToLocalList}
            >
              <AddIcon />
            </Button>
          </Grid>
        </Grid>

        <List>
          {foods.map((item, index) => (
            <ListItem
              key={index}
              secondaryAction={
                <IconButton
                  onClick={() => setFoods(foods.filter((_, i) => i !== index))}
                >
                  <DeleteIcon color="error" />
                </IconButton>
              }
            >
              <ListItemText
                primary={item.foodName}
                secondary={`${item.calories} cal`}
              />
            </ListItem>
          ))}
        </List>

        {(foods.length > 0 || burntCalories > 0) && (
          <Box sx={{ mt: 4, pt: 2, borderTop: "1px solid #eee" }}>
            <Grid container justifyContent="space-between" alignItems="center">
              <Box>
                <Typography variant="caption" color="text.secondary">
                  Net Calories
                </Typography>
                <Typography
                  variant="h4"
                  fontWeight="900"
                  color={netTotal > dailyLimit ? "error.main" : "success.main"}
                >
                  {netTotal} cal
                </Typography>
              </Box>
              <Button
                variant="contained"
                color="success"
                size="large"
                startIcon={<SaveIcon />}
                onClick={handleSaveMealLog}
                disabled={loading}
              >
                Save Log
              </Button>
            </Grid>
          </Box>
        )}
      </Paper>
      <Displaymeals refreshTrigger={refreshTrigger} />
    </Container>
  );
}
