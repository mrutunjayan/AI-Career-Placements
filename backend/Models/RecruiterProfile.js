
import mongoose from "mongoose";

const recruiterProfileSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true
    },
    companyName: {
      type: String,
      required: true
    },
    designation: {
      type: String,
      default: ""
    },
    companyWebsite: {
      type: String,
      default: ""
    },
    companyDescription: {
      type: String,
      default: ""
    },
    companyLogo: {
      type: String,
      default: ""
    },
    location: {
      type: String,
      default: ""
    },
    phone: {
      type: String,
      default: ""
    },
    isApproved: {
      type: Boolean,
      default: false
    }
  },
  { timestamps: true }
);

const RecruiterProfile = mongoose.model(
  "RecruiterProfile",
  recruiterProfileSchema
);

export default RecruiterProfile;
