const mongoose = require('mongoose');

const matchSchema = new mongoose.Schema(
  {
    tournament: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Tournament',
      required: [true, 'Tournament is required'],
    },
    teamA: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Team',
      required: [true, 'Team A is required'],
    },
    teamB: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Team',
      required: [true, 'Team B is required'],
      validate: {
        validator: function (val) {
          return !this.teamA || val.toString() !== this.teamA.toString();
        },
        message: 'Team A and Team B must be different teams',
      },
    },
    scorer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    scheduledAt: {
      type: Date,
      required: [true, 'Scheduled date and time is required'],
    },
    venue: {
      type: String,
      trim: true,
      default: 'Main Ground',
    },
    status: {
      type: String,
      enum: ['upcoming', 'live', 'completed'],
      default: 'upcoming',
    },
    scoreA: {
      type: Number,
      default: 0,
      min: [0, 'Score cannot be negative'],
    },
    scoreB: {
      type: Number,
      default: 0,
      min: [0, 'Score cannot be negative'],
    },
    detailA: {
      type: String,
      trim: true,
      default: '',
    },
    detailB: {
      type: String,
      trim: true,
      default: '',
    },
    winner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Team',
      default: null,
    },
    isDraw: {
      type: Boolean,
      default: false,
    },
    resultSummary: {
      type: String,
      trim: true,
      default: '',
    },
    lastUpdatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
  },
  { timestamps: true }
);

matchSchema.index({ tournament: 1, status: 1 });
matchSchema.index({ scheduledAt: -1 });

module.exports = mongoose.model('Match', matchSchema);
