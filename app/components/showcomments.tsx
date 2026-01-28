"use client";

import { useState, useEffect } from "react";
import {
  Typography,
  Box,
  Rating,
  TextField,
  Button,
  Paper,
  Divider,
  Stack,
  Avatar,
  CircularProgress,
  IconButton,
  Snackbar,
  Alert,
  Slide,
  Dialog,
  DialogTitle,
  DialogActions,
  Chip,
} from "@mui/material";
import { blue, red, grey } from "@mui/material/colors";
import CommentIcon from "@mui/icons-material/Comment";
import DeleteIcon from "@mui/icons-material/Delete";

interface CommentSectionProps {
  workoutId: string;
  initialNumReviews: number;
  currentUserId: string | null;
}

export default function CommentSection({
  workoutId,
  initialNumReviews,
  currentUserId,
}: CommentSectionProps) {
  const [comments, setComments] = useState<any[]>([]);
  const [showComments, setShowComments] = useState(false);
  const [commentsLoading, setCommentsLoading] = useState(false);
  const [userRating, setUserRating] = useState<number | null>(5);
  const [commentText, setCommentText] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [commentCount, setCommentCount] = useState(initialNumReviews);

  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [notification, setNotification] = useState({
    open: false,
    message: "",
    severity: "success" as "success" | "error" | "warning",
  });

  useEffect(() => {
    setCommentCount(initialNumReviews);
  }, [initialNumReviews]);

  const handleToggleComments = async () => {
    if (!showComments && comments.length === 0) {
      setCommentsLoading(true);
      try {
        const res = await fetch(`/api/showcomments?workoutId=${workoutId}`);
        const data = await res.json();
        setComments(data);
        setCommentCount(data.length);
      } catch (err) {
        setNotification({
          open: true,
          message: "Failed to load reviews",
          severity: "error",
        });
      } finally {
        setCommentsLoading(false);
      }
    }
    setShowComments(!showComments);
  };

  const handleSubmitReview = async () => {
    if (!commentText.trim()) {
      setNotification({
        open: true,
        message: "Please enter a comment.",
        severity: "warning",
      });
      return;
    }
    setSubmitting(true);
    try {
      const response = await fetch("/api/showcomments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          workoutId,
          rating: userRating,
          content: commentText,
        }),
      });

      if (response.ok) {
        const result = await response.json();
        setComments((prev) => [result.data, ...prev]);
        setCommentCount((prev) => prev + 1);
        setCommentText("");
        setShowComments(true);
        setNotification({
          open: true,
          message: "Review posted!",
          severity: "success",
        });
      } else {
        const errorData = await response.json();
        setNotification({
          open: true,
          message: errorData.message || "Error submitting review.",
          severity: "error",
        });
      }
    } catch (err) {
      setNotification({
        open: true,
        message: "Error submitting review.",
        severity: "error",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteId) return;
    try {
      const response = await fetch(`/api/showcomments?id=${deleteId}`, {
        method: "DELETE",
      });
      if (response.ok) {
        setComments((prev) => prev.filter((c) => c._id !== deleteId));
        setCommentCount((prev) => prev - 1);
        setNotification({
          open: true,
          message: "Review deleted",
          severity: "success",
        });
      } else {
        setNotification({
          open: true,
          message: "Failed to delete review",
          severity: "error",
        });
      }
    } catch (error) {
      setNotification({
        open: true,
        message: "Error deleting review",
        severity: "error",
      });
    } finally {
      setDeleteId(null);
    }
  };

  return (
    <Box sx={{ mt: 4 }}>
      {/*  TOP NOTIFICATION */}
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

      {/* DELETE CONFIRMATION  */}
      <Dialog open={Boolean(deleteId)} onClose={() => setDeleteId(null)}>
        <DialogTitle sx={{ fontWeight: "bold" }}>Delete Review?</DialogTitle>
        <Box sx={{ p: 3, pt: 0 }}>
          <Typography variant="body2" color="text.secondary">
            Are you sure you want to permanently remove your review? This cannot
            be undone.
          </Typography>
        </Box>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setDeleteId(null)} color="inherit">
            Cancel
          </Button>
          <Button
            onClick={handleConfirmDelete}
            color="error"
            variant="contained"
          >
            Delete
          </Button>
        </DialogActions>
      </Dialog>

      <Divider sx={{ my: 6 }} />

      {/* Review Input */}
      <Paper
        elevation={3}
        sx={{ p: 4, borderRadius: 3, bgcolor: "#fcfcfc", mb: 4 }}
      >
        <Typography variant="h5" gutterBottom sx={{ fontWeight: "bold" }}>
          Rate this Workout
        </Typography>
        <Stack spacing={3}>
          <Rating
            value={userRating}
            precision={0.5}
            size="large"
            onChange={(e, n) => setUserRating(n)}
          />
          <TextField
            label="Your Comment"
            multiline
            rows={3}
            fullWidth
            variant="outlined"
            placeholder="Share your thoughts on this workout..."
            value={commentText}
            onChange={(e) => setCommentText(e.target.value)}
          />
          <Button
            variant="contained"
            onClick={handleSubmitReview}
            disabled={submitting || !currentUserId}
            sx={{ alignSelf: "flex-start", px: 4, py: 1, borderRadius: 2 }}
          >
            {!currentUserId
              ? "Login to Review"
              : submitting
                ? "Posting..."
                : "Submit Review"}
          </Button>
        </Stack>
      </Paper>

      {/* Toggle Comments Button */}
      <Box sx={{ display: "flex", justifyContent: "center", mb: 4 }}>
        <Button
          variant="outlined"
          startIcon={<CommentIcon />}
          onClick={handleToggleComments}
          sx={{ borderRadius: 8, px: 4, textTransform: "none" }}
        >
          {showComments ? "Hide Reviews" : `Show Reviews (${commentCount})`}
        </Button>
      </Box>

      {/* Comments List */}
      {showComments && (
        <Box sx={{ pb: 10 }}>
          {commentsLoading ? (
            <Box sx={{ textAlign: "center" }}>
              <CircularProgress />
            </Box>
          ) : comments.length === 0 ? (
            <Typography align="center" color="text.secondary">
              No reviews yet. Be the first!
            </Typography>
          ) : (
            <Stack spacing={2}>
              {comments.map((c: any) => {
                const commentOwnerId = String(
                  typeof c.userId === "object" ? c.userId._id : c.userId,
                ).trim();
                const loggedInId = String(currentUserId).trim();
                const isOwner = currentUserId && commentOwnerId === loggedInId;

                return (
                  <Paper
                    key={c._id}
                    sx={{
                      p: 2,
                      borderRadius: 2,
                      "&:hover": { borderColor: blue[200] },
                    }}
                    variant="outlined"
                  >
                    <Stack
                      direction="row"
                      spacing={2}
                      alignItems="center"
                      sx={{ mb: 1 }}
                    >
                      <Avatar
                        src={c.userId?.profilePicture}
                        sx={{ bgcolor: blue[500], width: 38, height: 38 }}
                      >
                        {c.userId?.username?.charAt(0).toUpperCase() || "U"}
                      </Avatar>

                      <Box sx={{ flexGrow: 1 }}>
                        <Stack direction="row" spacing={1} alignItems="center">
                          <Typography
                            variant="subtitle2"
                            sx={{ fontWeight: "bold" }}
                          >
                            {c.userId?.username || "User"}
                          </Typography>
                          {isOwner && (
                            <Chip
                              label="You"
                              size="small"
                              sx={{ height: 20, fontSize: "0.65rem" }}
                            />
                          )}
                        </Stack>
                        <Rating
                          value={c.rating}
                          readOnly
                          size="small"
                          precision={0.5}
                        />
                      </Box>

                      {isOwner && (
                        <IconButton
                          onClick={() => setDeleteId(c._id)}
                          size="small"
                          sx={{
                            color: red[400],
                            "&:hover": { bgcolor: red[50] },
                          }}
                        >
                          <DeleteIcon fontSize="small" />
                        </IconButton>
                      )}
                    </Stack>

                    <Typography
                      variant="body2"
                      sx={{ ml: 7, color: grey[800] }}
                    >
                      {c.content}
                    </Typography>
                  </Paper>
                );
              })}
            </Stack>
          )}
        </Box>
      )}
    </Box>
  );
}
