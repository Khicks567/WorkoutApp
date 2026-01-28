const mongoose = require("mongoose");

const ExerciseSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, "Exercise name is required"],
    trim: true,
  },
  type: {
    type: String,
    required: true,
    enum: [
      "Weightlifting",
      "Bodyweight",
      "Powerlifting",
      "Kettlebell Training",
      "Running/Walking",
      "Yoga",
      "Pilates",
      "Stretching",
      "HIIT",
      "CrossFit",
      "Circuit Training",
      "Balance Training",
    ],
  },
  notes: {
    type: String,
    trim: true,
    default: "",
  },
  // --- FLEXIBLE VIDEO STORAGE ---
  videoUrl: {
    type: String,
    trim: true,

    match: [/^https?:\/\/.+/, "Please enter a valid URL"],
    default: "",
  },

  cloudinaryPublicId: {
    type: String,
    default: null,
  },

  videoSource: {
    type: String,
    enum: ["upload", "external", "none"],
    default: "none",
  },
  // ------------------------------------------
  sets: { type: Number, default: 1 },
  reps: { type: Number, default: 1 },
  rest: { type: Number, default: 0 },
  frontendId: { type: String },
});

const WorkoutSchema = new mongoose.Schema(
  {
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "A workout must belong to a user"],
    },
    workoutTitle: {
      type: String,
      required: [true, "Workout title is required"],
      trim: true,
      default: "Untitled Workout",
    },
    modality: {
      type: String,
      required: true,
      enum: [
        "Cardiovascular (Aerobic) Exercise",
        "Strength & Resistance Training (Anaerobic)",
        "Flexibility and Mobility",
        "High-Intensity & Functional Training",
      ],
    },
    averageRating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
      set: (val: number) => Math.round(val * 10) / 10,
    },
    numReviews: {
      type: Number,
      default: 0,
    },
    date: {
      type: Date,
      default: Date.now,
    },
    exercises: [ExerciseSchema],
    summary: {
      type: String,
      trim: true,
      default: "",
    },
  },
  {
    timestamps: true,
  },
);

WorkoutSchema.post("findOneAndDelete", async function (doc: any) {
  if (doc) {
    const UserModel = mongoose.models.User || mongoose.model("User");
    await UserModel.updateMany(
      { likedWorkouts: doc._id },
      { $pull: { likedWorkouts: doc._id } },
    );
  }
});

const CreateWorkout =
  mongoose.models.Workout || mongoose.model("Workout", WorkoutSchema);

export default CreateWorkout;
