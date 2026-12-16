import mongoose from "mongoose";
import { CATEGORIES, URGENCIES } from "../utils/validators.js";

const ticketSchema = new mongoose.Schema(
  {
    ticketId: { type: String, required: true, unique: true },
    hostel: { type: String, required: true },
    room_number: { type: String, required: true },
    issue_category: { type: String, enum: CATEGORIES, required: true },
    urgency: { type: String, enum: URGENCIES, required: true },
    description: { type: String, default: "No description provided" },
    status: { type: String, default: "Open" },
  },
  { timestamps: true } // adds createdAt automatically
);

// Frontend ko wahi shape chahiye jo pehle thi (no _id / __v)
ticketSchema.set("toJSON", {
  transform: (doc, ret) => {
    delete ret._id;
    delete ret.__v;
    delete ret.updatedAt;
    return ret;
  },
});

export default mongoose.model("Ticket", ticketSchema);