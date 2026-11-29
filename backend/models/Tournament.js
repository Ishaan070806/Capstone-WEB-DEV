const mongoose = require('mongoose');

const tournamentSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Tournament name is required'],
      trim: true,
      minlength: [3, 'Tournament name must be at least 3 characters'],
      maxlength: [100, 'Tournament name cannot exceed 100 characters'],
    },
    sport: {
      type: String,
      required: [true, 'Sport is required'],
      enum: {
        values: ['cricket', 'kabaddi', 'football'],
        message: 'Sport must be cricket, kabaddi, or football',
      },
    },
    location: {
      type: String,
      required: [true, 'Location/ground is required'],
      trim: true,
    },
    startDate: {
      type: Date,
      required: [true, 'Start date is required'],
    },
    endDate: {
      type: Date,
      required: [true, 'End date is required'],
      validate: {
        validator: function (val) {
          return !this.startDate || val >= this.startDate;
        },
        message: 'End date must be on or after start date',
      },
    },
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected', 'completed'],
      default: 'pending',
    },
    organiser: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Organiser is required'],
    },
    approvedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    pointsConfig: {
      win: { type: Number, default: 2, min: 1 },
      draw: { type: Number, default: 1, min: 0 },
      loss: { type: Number, default: 0, min: 0 },
    },
  },
  { timestamps: true }
);

tournamentSchema.index({ status: 1, sport: 1 });
tournamentSchema.index({ organiser: 1 });

module.exports = mongoose.model('Tournament', tournamentSchema);
