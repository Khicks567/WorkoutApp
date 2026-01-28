"use client";

import { useState, useEffect } from "react";
import {
  Box,
  Typography,
  Button,
  Paper,
  Stack,
  IconButton,
} from "@mui/material";
import PlayArrowIcon from "@mui/icons-material/PlayArrow";
import PauseIcon from "@mui/icons-material/Pause";
import RestartAltIcon from "@mui/icons-material/RestartAlt";

export default function Timer() {
  const [seconds, setSeconds] = useState(0);
  const [isActive, setIsActive] = useState(false);

  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (isActive) {
      interval = setInterval(() => {
        setSeconds((prev) => prev + 10);
      }, 10);
    } else {
      if (interval) clearInterval(interval);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isActive]);

  const formatTime = () => {
    const minutes = Math.floor(seconds / 60000);
    const second = Math.floor((seconds % 60000) / 1000);
    const milliseconds = Math.floor((seconds % 1000) / 10);

    return `${minutes.toString().padStart(2, "0")}:${second
      .toString()
      .padStart(2, "0")}.${milliseconds.toString().padStart(2, "0")}`;
  };

  const toggleTimer = () => setIsActive(!isActive);
  const resetTimer = () => {
    setIsActive(false);
    setSeconds(0);
  };

  return (
    <Paper
      elevation={6}
      sx={{
        p: { xs: 0, sm: 4 },
        width: "fit-content",
        mx: "auto",
        borderRadius: 4,

        bgcolor: "#FF8A9D",
        color: "white",
      }}
    >
      <Stack direction="column" alignItems="center" spacing={{ xs: 1, sm: 2 }}>
        <Typography
          variant="overline"
          sx={{
            fontSize: { xs: "0.7rem", sm: "1rem" },
            letterSpacing: 2,

            color: "white",
            opacity: 0.9,
          }}
        >
          Elapsed Time
        </Typography>

        <Typography
          sx={{
            fontFamily: "monospace",
            fontWeight: "bold",
            fontSize: { xs: "2.5rem", sm: "6rem" },
            lineHeight: 1,
            my: { xs: 1, sm: 2 },
          }}
        >
          {formatTime()}
        </Typography>

        <Stack direction="row" spacing={{ xs: 2, sm: 3 }} alignItems="center">
          <Button
            variant="contained"
            onClick={toggleTimer}
            startIcon={
              isActive ? (
                <PauseIcon sx={{ fontSize: { xs: 20, sm: 30 } }} />
              ) : (
                <PlayArrowIcon sx={{ fontSize: { xs: 20, sm: 30 } }} />
              )
            }
            sx={{
              borderRadius: 20,
              px: { xs: 3, sm: 6 },
              py: { xs: 1, sm: 1.5 },
              fontSize: { xs: "0.9rem", sm: "1.2rem" },
              fontWeight: "bold",
              textTransform: "none",
              boxShadow: "none",

              bgcolor: isActive ? "black" : "white",
              color: isActive ? "white" : "#FF8A9D",
              "&:hover": {
                bgcolor: isActive ? "#333" : "#f5f5f5",
                boxShadow: "none",
              },
            }}
          >
            {isActive ? "Pause" : "Start"}
          </Button>

          <IconButton
            onClick={resetTimer}
            sx={{
              color: "white",
              bgcolor: "rgba(255,255,255,0.15)",
              "&:hover": { bgcolor: "rgba(255,255,255,0.3)" },
              p: { xs: 1, sm: 2 },
            }}
          >
            <RestartAltIcon sx={{ fontSize: { xs: 25, sm: 35 } }} />
          </IconButton>
        </Stack>
      </Stack>
    </Paper>
  );
}
