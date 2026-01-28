"use client";
import NumberField from "./numberfield";
import Stack from "@mui/material/Stack";
import Button from "@mui/material/Button";
import { TextField, Typography, Divider, Box } from "@mui/material";
import CloudUploadIcon from "@mui/icons-material/CloudUpload";
import LinkIcon from "@mui/icons-material/Link";

interface WorkoutFormProps {
  handleAddExercise: (e: React.FormEvent) => void;
  reps: number;
  setReps: (val: number) => void;
  sets: number;
  setSets: (val: number) => void;
  rest: number;
  setRest: (val: number) => void;
  notes: string;
  setNotes: (val: string) => void;

  videoUrl: string;
  setVideoUrl: (val: string) => void;
  videoFile: File | null;
  setVideoFile: (file: File | null) => void;
}

export default function Runningform({
  handleAddExercise,
  setReps,
  reps,
  setRest,
  rest,
  setSets,
  sets,
  notes,
  setNotes,
  videoUrl,
  setVideoUrl,
  videoFile,
  setVideoFile,
}: WorkoutFormProps) {
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setVideoFile(e.target.files[0]);
      setVideoUrl("");
    }
  };

  return (
    <>
      <form onSubmit={handleAddExercise}>
        <Stack spacing={3}>
          <NumberField
            label="Length (miles)"
            min={0.1}
            value={sets}
            step={0.01}
            onChange={(val) => setSets(val || 0)}
          />
          <NumberField
            label="Exercise duration (seconds)"
            min={1}
            value={reps}
            onChange={(val) => setReps(val || 0)}
          />
          <NumberField
            label="Rest after Length/duration (seconds)"
            min={0}
            value={rest}
            onChange={(val) => setRest(val || 0)}
          />

          <Divider>
            <Typography variant="caption" color="textSecondary">
              VIDEO OR ROUTE LINK
            </Typography>
          </Divider>

          <Box>
            <TextField
              label="Video URL (YouTube, Vimeo, etc.)"
              variant="outlined"
              fullWidth
              placeholder="https://youtube.com/..."
              value={videoUrl}
              onChange={(e) => {
                setVideoUrl(e.target.value);
                if (e.target.value) setVideoFile(null);
              }}
              InputProps={{
                startAdornment: (
                  <LinkIcon sx={{ mr: 1, color: "action.active" }} />
                ),
              }}
            />

            <Typography variant="body2" sx={{ textAlign: "center", my: 1 }}>
              OR
            </Typography>

            <Button
              component="label"
              variant="contained"
              startIcon={<CloudUploadIcon />}
              fullWidth
              sx={{
                bgcolor: videoFile ? "success.main" : "#000068",
                "&:hover": { bgcolor: videoFile ? "success.dark" : "#00008b" },
              }}
            >
              {videoFile ? `Selected: ${videoFile.name}` : "Upload Video File"}
              <input
                type="file"
                hidden
                accept="video/*"
                onChange={handleFileChange}
              />
            </Button>
            {videoFile && (
              <Typography
                variant="caption"
                color="success.main"
                sx={{ mt: 0.5, display: "block", textAlign: "center" }}
              >
                File ready for upload
              </Typography>
            )}
          </Box>

          <Divider />

          <TextField
            label="Exercise Notes"
            multiline
            rows={4}
            variant="outlined"
            fullWidth
            placeholder="Exercise Notes"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />

          <Button
            type="submit"
            variant="contained"
            sx={{ bgcolor: "#000068", py: 1.5 }}
          >
            Add Exercise to Workout
          </Button>
        </Stack>
      </form>
    </>
  );
}
