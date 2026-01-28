"use client";

import React, { useState } from "react";
import {
  Container,
  Box,
  Paper,
  Typography,
  TextField,
  Button,
  Link as MuiLink,
  Stack,
  Avatar,
  IconButton,
  Snackbar,
  Alert,
  Slide,
  CircularProgress,
  Backdrop,
} from "@mui/material";
import { PhotoCamera, PersonAddOutlined } from "@mui/icons-material";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function SignupPage() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    username: "",
    password: "",
  });
  const [profileImage, setProfileImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const [notification, setNotification] = useState({
    open: false,
    message: "",
    severity: "success" as "success" | "error",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setProfileImage(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    let base64Image = "";

    try {
      if (profileImage) {
        const reader = new FileReader();
        base64Image = await new Promise((resolve) => {
          reader.onload = () => resolve(reader.result as string);
          reader.readAsDataURL(profileImage);
        });
      }

      const payload = {
        username: formData.username,
        password: formData.password,
        profilePicture: base64Image,
      };

      const response = await fetch("/api/siginup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        setNotification({
          open: true,
          message: "Account created successfully! Redirecting to login...",
          severity: "success",
        });

        setTimeout(() => {
          router.push("/login");
        }, 1500);
      } else {
        const err = await response.json();
        setNotification({
          open: true,
          message: err.error || "Signup failed.",
          severity: "error",
        });
      }
    } catch (error) {
      console.error("Signup Error:", error);
      setNotification({
        open: true,
        message: "A network error occurred.",
        severity: "error",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        bgcolor: "#f5f5f5",
        p: 2,
      }}
    >
      {/* LOADING */}
      <Backdrop
        sx={{ color: "#fff", zIndex: (theme) => theme.zIndex.drawer + 1 }}
        open={loading}
      >
        <Stack alignItems="center" spacing={2}>
          <CircularProgress color="inherit" />
          <Typography variant="h6">Creating your profile...</Typography>
        </Stack>
      </Backdrop>

      {/* NOTIFICATIONS */}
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
            fontWeight: "bold",
            borderRadius: 2,
            boxShadow: 6,
          }}
        >
          {notification.message}
        </Alert>
      </Snackbar>

      <Container maxWidth="xs">
        <Paper
          elevation={6}
          sx={{
            p: 4,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            borderRadius: 3,
          }}
        >
          <Box
            sx={{
              bgcolor: "secondary.main",
              color: "white",
              p: 1.5,
              borderRadius: "50%",
              mb: 2,
            }}
          >
            <PersonAddOutlined />
          </Box>

          <Typography
            variant="h5"
            component="h1"
            gutterBottom
            sx={{ fontWeight: "bold" }}
          >
            Create Account
          </Typography>

          <Box
            component="form"
            onSubmit={handleSubmit}
            sx={{ width: "100%", mt: 2 }}
          >
            <Stack spacing={3} alignItems="center">
              <Box sx={{ position: "relative" }}>
                <Avatar
                  src={imagePreview || ""}
                  sx={{
                    width: 100,
                    height: 100,
                    mb: 1,
                    border: "2px solid #1976d2",
                  }}
                />
                <IconButton
                  color="primary"
                  aria-label="upload picture"
                  component="label"
                  sx={{
                    position: "absolute",
                    bottom: 5,
                    right: -5,
                    bgcolor: "white",
                    boxShadow: 2,
                    "&:hover": { bgcolor: "#f0f0f0" },
                  }}
                >
                  <input
                    hidden
                    accept="image/*"
                    type="file"
                    onChange={handleImageChange}
                  />
                  <PhotoCamera fontSize="small" />
                </IconButton>
              </Box>
              <Typography variant="caption" color="text.secondary">
                Upload Profile Picture
              </Typography>

              <TextField
                fullWidth
                label="Username"
                name="username"
                required
                value={formData.username}
                onChange={handleChange}
                autoComplete="username"
              />

              <TextField
                fullWidth
                label="Password"
                name="password"
                type="password"
                required
                value={formData.password}
                onChange={handleChange}
                autoComplete="new-password"
              />

              <Button
                type="submit"
                fullWidth
                variant="contained"
                size="large"
                disabled={loading}
                sx={{ py: 1.5, borderRadius: 2, fontWeight: "bold" }}
              >
                {loading ? "Processing..." : "Sign Up"}
              </Button>

              <Box sx={{ textAlign: "center" }}>
                <Typography variant="body2">
                  Already have an account?{" "}
                  <MuiLink
                    component={Link}
                    href="/login"
                    underline="hover"
                    sx={{ fontWeight: "bold" }}
                  >
                    Login
                  </MuiLink>
                </Typography>
              </Box>
            </Stack>
          </Box>
        </Paper>
      </Container>
    </Box>
  );
}
