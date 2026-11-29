const mongoose = require('mongoose');

const teamSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Team name is required'],
      trim: true,
      minlength: [2, 'Team name must be at least 2 characters'],
      maxlength: [60, 'Team name cannot exceed 60 characters'],
    },
    shortCode: {
      type: String,
      required: [true, 'Team short code is required'],
      uppercase: true,
      trim: true,
      minlength: [2, 'Short code must be 2 to 5 characters'],
      maxlength: [5, 'Short code must be 2 to 5 characters'],
    },
    captainName: {
      type: String,
      trim: true,
      default: '',
    },
    tournament: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Tournament',
      required: [true, 'Tournament reference is required'],
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  { timestamps: true }
);

teamSchema.index({ tournament: 1, name: 1 }, { unique: true });

module.exports = mongoose.model('Team', teamSchema);
