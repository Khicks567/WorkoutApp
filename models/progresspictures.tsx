import mongoose, { Schema, Document, Model } from "mongoose";

export interface IProgressPicture extends Document {
  createdBy: mongoose.Types.ObjectId;
  date: Date;
  images: string[];
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const ProgressPictureSchema: Schema<IProgressPicture> = new Schema(
  {
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    date: {
      type: Date,
      default: Date.now,
      required: true,
    },
    images: {
      type: [String],
      required: true,
      validate: {
        validator: function (val: string[]) {
          return val.length <= 5;
        },
        message: "You can upload a maximum of 5 pictures per entry.",
      },
    },
    notes: {
      type: String,
      trim: true,
      maxlength: 500,
    },
  },
  {
    timestamps: true,
  },
);

const ProgressPicture: Model<IProgressPicture> =
  mongoose.models.ProgressPicture ||
  mongoose.model<IProgressPicture>("ProgressPicture", ProgressPictureSchema);

export default ProgressPicture;
