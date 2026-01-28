"use client";

import { useState, useEffect, JSX } from "react";
import {
  Avatar,
  Typography,
  Container,
  Box,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Paper,
  Divider,
  CircularProgress,
  Button,
} from "@mui/material";
import {
  History,
  Favorite,
  FitnessCenter,
  ChevronRight,
} from "@mui/icons-material";
import Link from "next/link";

interface UserProfile {
  _id: string;
  username: string;
  profilePicture: string;
  createdWorkouts: any[];
  likedWorkouts: any[];
  savedWorkouts: any[];
}

export default function ProfilePage() {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        setLoading(true);

        const res = await fetch(`/api/profile`);

        if (!res.ok) {
          throw new Error("Failed to load profile. Please login again.");
        }

        const data = await res.json();
        setUser(data);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  if (loading) {
    return (
      <Box
        sx={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          height: "100vh",
        }}
      >
        <CircularProgress />
      </Box>
    );
  }

  if (error || !user) {
    return (
      <Container sx={{ mt: 15, textAlign: "center" }}>
        <Typography variant="h5" color="error" gutterBottom>
          {error || "User Not Found"}
        </Typography>
        <Button component={Link} href="/login" variant="contained">
          Go to Login
        </Button>
      </Container>
    );
  }

  return (
    <Container maxWidth="sm" sx={{ mt: 15, mb: 4 }}>
      <Paper elevation={3} sx={{ p: 4, borderRadius: 4, textAlign: "center" }}>
        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            mb: 4,
          }}
        >
          <Avatar
            src={user.profilePicture}
            alt={user.username}
            sx={{
              width: 120,
              height: 120,
              mb: 2,
              border: "4px solid",
              borderColor: "primary.main",
              fontSize: "3rem",
            }}
          >
            {user.username.charAt(0).toUpperCase()}
          </Avatar>
          <Typography variant="h4" fontWeight="bold">
            {user.username}
          </Typography>
        </Box>

        <Divider sx={{ mb: 2 }} />

        <List component="nav">
          <ProfileLinkItem
            title="Created Workouts"
            count={user.createdWorkouts.length}
            icon={<FitnessCenter color="primary" />}
            href={`/myworkouts`}
          />
          <ProfileLinkItem
            title="Saved Sessions"
            count={user.savedWorkouts.length}
            icon={<History color="secondary" />}
            href={`/showsavedworkouts`}
          />
          <ProfileLinkItem
            title="Liked Workouts"
            count={user.likedWorkouts.length}
            icon={<Favorite sx={{ color: "#f44336" }} />}
            href={`/likedworkouts`}
          />
        </List>
      </Paper>
    </Container>
  );
}

function ProfileLinkItem({
  title,
  count,
  icon,
  href,
}: {
  title: string;
  count: number;
  icon: JSX.Element;
  href: string;
}) {
  return (
    <ListItem disablePadding>
      <ListItemButton
        component={Link}
        href={href}
        sx={{ borderRadius: 2, mb: 1 }}
      >
        <ListItemIcon sx={{ minWidth: 40 }}>{icon}</ListItemIcon>
        <ListItemText primary={title} secondary={`${count} items`} />
        <ChevronRight color="disabled" />
      </ListItemButton>
    </ListItem>
  );
}
