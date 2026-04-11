import mongoose, { type Document, Schema } from "mongoose";

export interface IUser extends Document {
  fullName: string;
  email: string;
  phone: string;
  country: string;
  countryCode: string;
  currency: string;
  amount: number;
  package: string;
  paymentStatus: "Pending" | "Paid";
  userKey: string | null;
  flutterwaveRef: string | null;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    fullName: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    phone: { type: String, required: true, trim: true },
    country: { type: String, required: true },
    countryCode: { type: String, required: true },
    currency: { type: String, required: true },
    amount: { type: Number, required: true },
    package: { type: String, required: true, default: "Standard" },
    paymentStatus: { type: String, enum: ["Pending", "Paid"], default: "Pending" },
    userKey: { type: String, default: null },
    flutterwaveRef: { type: String, default: null },
  },
  { timestamps: true }
);

export const User = mongoose.model<IUser>("User", UserSchema);
