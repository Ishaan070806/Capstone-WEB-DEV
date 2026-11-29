const Team = require('../models/Team');
const Tournament = require('../models/Tournament');
const Match = require('../models/Match');
const { AppError } = require('../middleware/errorMiddleware');

const createTeam = async (req, res, next) => {
  try {
    const { name, shortCode, captainName, tournamentId } = req.body;
    const tournament = await Tournament.findById(tournamentId);
    if (!tournament) {
      return next(new AppError('Tournament not found', 404));
    }

    if (
      req.user.role !== 'admin' &&
      tournament.organiser.toString() !== req.user._id.toString()
    ) {
      return next(new AppError('Only the tournament organiser or admin can add teams', 403));
    }

    const team = await Team.create({
      name,
      shortCode,
      captainName,
      tournament: tournamentId,
      createdBy: req.user._id,
    });

    res.status(201).json({ success: true, data: team });
  } catch (error) {
    next(error);
  }
};

const getTeamsByTournament = async (req, res, next) => {
  try {
    const { tournamentId } = req.query;
    const filter = tournamentId ? { tournament: tournamentId } : {};
    const teams = await Team.find(filter)
      .populate('tournament', 'name sport')
      .sort({ name: 1 });

    res.status(200).json({ success: true, count: teams.length, data: teams });
  } catch (error) {
    next(error);
  }
};

const getTeamById = async (req, res, next) => {
  try {
    const team = await Team.findById(req.params.id).populate('tournament', 'name sport location');
    if (!team) {
      return next(new AppError('Team not found', 404));
    }

    const matches = await Match.find({
      $or: [{ teamA: team._id }, { teamB: team._id }],
    })
      .populate('teamA', 'name shortCode')
      .populate('teamB', 'name shortCode')
      .populate('winner', 'name shortCode')
      .sort({ scheduledAt: -1 });

    res.status(200).json({ success: true, data: { team, matches } });
  } catch (error) {
    next(error);
  }
};

module.exports = { createTeam, getTeamsByTournament, getTeamById };
