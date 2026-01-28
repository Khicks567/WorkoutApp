import mongoose, { Schema, model, models } from "mongoose";

const CommentSchema = new Schema(
  {
    workoutId: {
      type: Schema.Types.ObjectId,
      ref: "Workout",
      required: true,
    },

    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
    },

    content: {
      type: String,
      required: [true, "Please provide a comment."],
      trim: true,
      maxlength: [500, "Comment cannot be more than 500 characters."],
    },

    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  },
);

CommentSchema.index({ workoutId: 1, userId: 1 }, { unique: true });

const Comment = models.Comment || model("Comment", CommentSchema);

export default Comment;
