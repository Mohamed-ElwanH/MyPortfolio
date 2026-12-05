const mongoose = require("mongoose");
const projectSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
  },
  meta: {
    type: String,
    required: true,
  },
  desc: {
    type: String,
    required: true,
  },
  tags: {
    type: String,
    required: true,
  },
  img: {
    type: String,
    trim: true,
    default: '',
    match: [
      /^$|^https?:\/\/\S+$/i,
      "Please fill a valid URL",
    ],
  },
  liveLink: {
    type: String,
    trim: true,
    default: '',
    match: [
      /^$|^https?:\/\/\S+$/i,
      "Please fill a valid URL",
    ],
  },
  repoLink: {
    type: String,
    trim: true,
    default: '',
    match: [
      /^$|^https?:\/\/\S+$/i,
      "Please fill a valid URL",
    ],
  },
  order: {
    type: Number,
    default: 0,
  },
}, { timestamps: true });
module.exports = mongoose.model("Projects", projectSchema);