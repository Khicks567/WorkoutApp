import mongoose, { Schema, Document, Model } from "mongoose";

interface IFoodItem {
  foodName: string;
  calories: number;
  image?: string;
}

interface ICalorieLog extends Document {
  createdBy: mongoose.Types.ObjectId;
  title: string;
  date: Date;
  foods: IFoodItem[];
  totalCalories: number;
  caloriesBurnt: number;
  appliedLimit: number;
}

const FoodItemSchema = new Schema<IFoodItem>({
  foodName: { type: String, required: true, trim: true },
  calories: { type: Number, required: true, default: 0 },
  image: { type: String, default: "" },
});

const CalorieLogSchema = new Schema<ICalorieLog>(
  {
    createdBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
    title: { type: String, default: "Meal Log" },
    date: { type: Date, default: Date.now },
    foods: [FoodItemSchema],
    totalCalories: { type: Number, default: 0 },
    caloriesBurnt: { type: Number, default: 0 },
    appliedLimit: {
      type: Number,
      required: true,
    },
  },
  { timestamps: true },
);

CalorieLogSchema.pre<ICalorieLog>("save", async function (this: ICalorieLog) {
  const foodTotal = this.foods
    ? this.foods.reduce((sum, item) => sum + (item.calories || 0), 0)
    : 0;

  this.totalCalories = foodTotal - (this.caloriesBurnt || 0);
});

const Calorie: Model<ICalorieLog> =
  mongoose.models.Calorie ||
  mongoose.model<ICalorieLog>("Calorie", CalorieLogSchema);

export default Calorie;
