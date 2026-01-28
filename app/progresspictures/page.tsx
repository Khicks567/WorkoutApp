"use client";

import React, { useState } from "react";
import {
  Box,
  Button,
  TextField,
  Typography,
  ImageList,
  ImageListItem,
  CircularProgress,
  Paper,
  IconButton,
  Snackbar,
  Alert,
  Slide,
  Tooltip,
} from "@mui/material";
import { CloudUpload, DeleteOutline, PhotoLibrary } from "@mui/icons-material";
import DisplayProgress from "../components/showprogresspictures";

interface ProgressUploadProps {
  userId: string;
}

export default function ProgressUpload({ userId }: ProgressUploadProps) {
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const [notification, setNotification] = useState({
    open: false,
    message: "",
    severity: "success" as "success" | "error",
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const filesArray = Array.from(e.target.files).slice(0, 5);
      setSelectedFiles(filesArray);

      previews.forEach((url) => URL.revokeObjectURL(url));

      const newPreviews = filesArray.map((file) => URL.createObjectURL(file));
      setPreviews(newPreviews);
    }
  };

  const clearSelection = () => {
    setSelectedFiles([]);
    setPreviews([]);
    setNotes("");
  };

  const handleUpload = async () => {
    if (selectedFiles.length === 0) return;

    setLoading(true);
    const formData = new FormData();
    formData.append("userId", userId);
    formData.append("notes", notes);

    selectedFiles.forEach((file) => {
      formData.append("images", file);
    });

    try {
      const res = await fetch("/api/progresspicturesupload", {
        method: "POST",
        body: formData,
      });

      if (res.ok) {
        setNotification({
          open: true,
          message: "Progress photos uploaded successfully!",
          severity: "success",
        });
        clearSelection();
        setRefreshTrigger((prev) => prev + 1);
      } else {
        throw new Error("Upload failed");
      }
    } catch (error) {
      setNotification({
        open: true,
        message: "Failed to upload photos. Please try again.",
        severity: "error",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Snackbar
        open={notification.open}
        autoHideDuration={4000}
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

      <Paper
        elevation={3}
        sx={{
          p: 3,
          borderRadius: 3,
          bgcolor: "background.paper",
          mb: 6,
          border: "1px solid",
          borderColor: "divider",
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", mb: 2, gap: 1 }}>
          <PhotoLibrary color="primary" />
          <Typography variant="h6" sx={{ fontWeight: "800" }}>
            Upload Progress
          </Typography>
        </Box>

        <TextField
          fullWidth
          label="How are you feeling? (Optional notes)"
          multiline
          rows={2}
          value={notes}
          onChange={(e) => {
            const value = e.target.value;
            const capitalized = value.charAt(0).toUpperCase() + value.slice(1);

            setNotes(capitalized);
          }}
          sx={{ mb: 3 }}
          placeholder="e.g., End of Week 4, feeling stronger!"
        />

        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            p: 3,
            border: "2px dashed",
            borderColor: selectedFiles.length > 0 ? "primary.main" : "grey.300",
            borderRadius: 2,
            bgcolor: selectedFiles.length > 0 ? "action.hover" : "grey.50",
            transition: "all 0.2s ease",
            mb: 3,
          }}
        >
          <Button
            component="label"
            variant={selectedFiles.length > 0 ? "text" : "contained"}
            startIcon={<CloudUpload />}
            sx={{ mb: selectedFiles.length > 0 ? 1 : 0 }}
          >
            {selectedFiles.length > 0
              ? "Change Photos"
              : "Select Progress Photos"}
            <input
              type="file"
              hidden
              multiple
              accept="image/*"
              onChange={handleFileChange}
            />
          </Button>

          {previews.length > 0 && (
            <Box sx={{ width: "100%", mt: 2 }}>
              <ImageList
                sx={{
                  width: "100%",
                  gridAutoFlow: "column",
                  gridTemplateColumns:
                    "repeat(auto-fill, minmax(100px, 1fr)) !important",
                  gap: 8,
                }}
                rowHeight={100}
              >
                {previews.map((url, index) => (
                  <ImageListItem
                    key={index}
                    sx={{ borderRadius: 2, overflow: "hidden", boxShadow: 1 }}
                  >
                    <img
                      src={url}
                      alt={`preview ${index}`}
                      loading="lazy"
                      style={{ objectFit: "cover", height: "100%" }}
                    />
                  </ImageListItem>
                ))}
              </ImageList>

              <Box sx={{ display: "flex", justifyContent: "flex-end", mt: 1 }}>
                <Tooltip title="Clear Selection">
                  <IconButton
                    onClick={clearSelection}
                    size="small"
                    color="error"
                  >
                    <DeleteOutline />
                  </IconButton>
                </Tooltip>
              </Box>
            </Box>
          )}
        </Box>

        <Button
          fullWidth
          variant="contained"
          size="large"
          onClick={handleUpload}
          disabled={loading || selectedFiles.length === 0}
          sx={{
            py: 1.5,
            fontWeight: "bold",
            boxShadow: 2,
          }}
        >
          {loading ? (
            <CircularProgress size={24} color="inherit" />
          ) : (
            `Upload ${selectedFiles.length} Photo${selectedFiles.length !== 1 ? "s" : ""}`
          )}
        </Button>
      </Paper>

      <DisplayProgress refreshTrigger={refreshTrigger} />
    </>
  );
}
