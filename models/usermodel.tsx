const mongoose = require("mongoose");
import "./workoutsmodel";
const SetEntrySchema = new mongoose.Schema({
  weight: { type: Number, default: 0 },
  reps: { type: Number, default: 0 },
});

const ExerciseEntrySchema = new mongoose.Schema({
  exerciseId: { type: mongoose.Schema.Types.ObjectId, ref: "Exercise" },
  name: String,
  sets: [SetEntrySchema],
});

const SavedWorkoutSchema = new mongoose.Schema({
  workoutId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Workout",
    required: true,
  },
  dateSaved: { type: Date, default: Date.now },
  loggedExercises: [ExerciseEntrySchema],
});

const UserSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    password: {
      type: String,
      required: true,
    },
    profilePicture: {
      type: String,
      default: "",
    },

    likedWorkouts: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Workout",
      },
    ],

    createdWorkouts: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Workout",
      },
    ],

    savedWorkouts: [SavedWorkoutSchema],

    dailyCalorieLimit: {
      type: Number,
      default: 2000,
    },
  },

  { timestamps: true },
);

const User = mongoose.models.User || mongoose.model("User", UserSchema);

export default User;
