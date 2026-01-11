const mongoose = require("mongoose");

const TestSessionSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },

  subTest: {
    type: String,
    required: true,
  },

  subCategory: {
    type: String,
    default: null,
  },

  questionIds: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Question",
    },
  ],

  startedAt: { type: Date, default: Date.now },
  finishedAt: { type: Date, default: null },
});

module.exports = mongoose.model("TestSession", TestSessionSchema);
