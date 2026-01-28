"use client";
import React, { useEffect, useState } from "react";
import {
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Typography,
  Box,
  ImageList,
  ImageListItem,
  Divider,
  Dialog,
  DialogTitle,
  DialogActions,
  Button,
  IconButton,
  Tooltip,
  Paper,
  Snackbar,
  Alert,
  Slide,
} from "@mui/material";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import PhotoLibraryIcon from "@mui/icons-material/PhotoLibrary";
import CloseIcon from "@mui/icons-material/Close";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";

interface DisplayProgressProps {
  refreshTrigger: number;
}

export default function DisplayProgress({
  refreshTrigger,
}: DisplayProgressProps) {
  const [history, setHistory] = useState<any[]>([]);
  const [selectedImg, setSelectedImg] = useState<string | null>(null);

  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [notification, setNotification] = useState({
    open: false,
    message: "",
    severity: "success" as "success" | "error",
  });

  const fetchProgress = async () => {
    try {
      const res = await fetch("/api/getprogresspictures");
      if (res.ok) {
        const data = await res.json();
        setHistory(data);
      }
    } catch (error) {
      console.error("Fetch progress error:", error);
    }
  };

  useEffect(() => {
    fetchProgress();
  }, [refreshTrigger]);

  const confirmDelete = async () => {
    if (!deleteId) return;

    try {
      const res = await fetch(`/api/getprogresspictures?id=${deleteId}`, {
        method: "DELETE",
      });

      if (res.ok) {
        setNotification({
          open: true,
          message: "Progress entry deleted",
          severity: "success",
        });
        fetchProgress();
      } else {
        const errData = await res.json();
        setNotification({
          open: true,
          message: errData.error || "Failed to delete",
          severity: "error",
        });
      }
    } catch (error) {
      setNotification({
        open: true,
        message: "A network error occurred",
        severity: "error",
      });
    } finally {
      setDeleteId(null);
    }
  };

  const groupedHistory = history.reduce((acc: any, entry: any) => {
    const dateKey = new Date(entry.date).toLocaleDateString("en-US", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });

    if (!acc[dateKey]) {
      acc[dateKey] = { date: dateKey, entries: [] };
    }
    acc[dateKey].entries.push(entry);
    return acc;
  }, {});

  const dateGroups = Object.values(groupedHistory);

  return (
    <Box sx={{ mt: 6, width: "100%" }}>
      {/* TOP NOTIFICATION */}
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

      <Typography variant="h5" fontWeight="bold" gutterBottom sx={{ mb: 3 }}>
        Progress Timeline
      </Typography>

      {dateGroups.map((group: any) => (
        <Accordion
          key={group.date}
          sx={{
            mb: 2,
            borderRadius: "8px !important",
            border: "1px solid #e0e0e0",
            overflow: "hidden",
          }}
        >
          <AccordionSummary expandIcon={<ExpandMoreIcon />}>
            <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
              <PhotoLibraryIcon color="primary" />
              <Typography fontWeight="bold">{group.date}</Typography>
              <Typography variant="caption" color="text.secondary">
                ({group.entries.length}{" "}
                {group.entries.length === 1 ? "upload" : "uploads"})
              </Typography>
            </Box>
          </AccordionSummary>

          <AccordionDetails sx={{ bgcolor: "#fafafa" }}>
            {group.entries.map((entry: any, eIdx: number) => (
              <Box key={entry._id} sx={{ mb: 3 }}>
                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    mb: 1,
                  }}
                >
                  <Typography
                    variant="subtitle2"
                    color="text.secondary"
                    sx={{ fontStyle: "italic" }}
                  >
                    {entry.notes || "No notes for this check-in"}
                  </Typography>
                  <Tooltip title="Delete Check-in">
                    <IconButton
                      size="small"
                      onClick={() => setDeleteId(entry._id)}
                    >
                      <DeleteOutlineIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                </Box>

                <ImageList
                  sx={{ width: "100%", mb: 1 }}
                  cols={5}
                  rowHeight={120}
                  gap={8}
                >
                  {entry.images.map((imgUrl: string, imgIdx: number) => (
                    <ImageListItem
                      key={imgIdx}
                      onClick={() => setSelectedImg(imgUrl)}
                      sx={{ cursor: "pointer", "&:hover": { opacity: 0.8 } }}
                    >
                      <img
                        src={imgUrl}
                        alt="Progress"
                        style={{
                          borderRadius: "4px",
                          height: "100%",
                          objectFit: "cover",
                        }}
                      />
                    </ImageListItem>
                  ))}
                </ImageList>
                {eIdx < group.entries.length - 1 && <Divider sx={{ my: 2 }} />}
              </Box>
            ))}
          </AccordionDetails>
        </Accordion>
      ))}

      {/* --- DELETE CONFIRMATION  --- */}
      <Dialog open={Boolean(deleteId)} onClose={() => setDeleteId(null)}>
        <DialogTitle sx={{ fontWeight: "bold" }}>
          Delete progress entry?
        </DialogTitle>
        <Box sx={{ p: 3, pt: 0 }}>
          <Typography variant="body2" color="text.secondary">
            This will permanently remove these photos and notes from your
            timeline.
          </Typography>
        </Box>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setDeleteId(null)} color="inherit">
            Cancel
          </Button>
          <Button onClick={confirmDelete} color="error" variant="contained">
            Delete
          </Button>
        </DialogActions>
      </Dialog>

      {/* --- IMAGE LIGHTBOX --- */}
      <Dialog
        open={Boolean(selectedImg)}
        onClose={() => setSelectedImg(null)}
        maxWidth="md"
        PaperProps={{ sx: { bgcolor: "transparent", boxShadow: "none" } }}
      >
        <Box sx={{ position: "relative" }}>
          <IconButton
            onClick={() => setSelectedImg(null)}
            sx={{
              position: "absolute",
              top: 8,
              right: 8,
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
        <Paper
          variant="outlined"
          sx={{ p: 4, textAlign: "center", bgcolor: "transparent" }}
        >
          <Typography color="text.secondary">
            No progress photos found. Start tracking today!
          </Typography>
        </Paper>
      )}
    </Box>
  );
}
