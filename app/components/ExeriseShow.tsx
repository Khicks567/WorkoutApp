import Typography from "@mui/material/Typography";

export interface ExerciseProps {
  sets: number;
  reps: number;
  rest: number;
}
export function WeightliftingShow({ sets, reps, rest }: ExerciseProps) {
  return (
    <>
      <Typography variant="body2">
        {sets} Sets | {reps} Reps | {rest}s Rest
      </Typography>
    </>
  );
}
export function YogaShow({ sets, reps, rest }: ExerciseProps) {
  return (
    <>
      <Typography variant="body2">
        {sets} Reps | {reps} Exercise duration (seconds) | {rest}s Rest
      </Typography>
    </>
  );
}
export function RunningShow({ sets, reps, rest }: ExerciseProps) {
  return (
    <>
      <Typography variant="body2">
        {sets} Length (miles) | {reps} Exercise duration (seconds) | {rest}s
        Rest
      </Typography>
    </>
  );
}
