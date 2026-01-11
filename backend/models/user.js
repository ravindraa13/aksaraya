const mongoose = require("mongoose");

const UserSchema = new mongoose.Schema(
  {
    /* ===============================
       IDENTITAS USER
    ================================ */
    name: {
      type: String,
      trim: true,
      required: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
    },

    /* ===============================
       AUTH
    ================================ */
    // ⛔ SATU-SATUNYA PASSWORD FIELD
    passwordHash: {
      type: String,
      required: true,
    },

    role: {
      type: String,
      enum: ["admin", "participant"],
      default: "participant",
    },

    /* ===============================
       STATUS AKUN (ADMIN CONTROL)
    ================================ */
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

module.exports =
  mongoose.models.User || mongoose.model("User", UserSchema);
