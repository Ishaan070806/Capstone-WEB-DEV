const Match = require('../models/Match');
const Tournament = require('../models/Tournament');
const Team = require('../models/Team');
const { AppError } = require('../middleware/errorMiddleware');

const createMatch = async (req, res, next) => {
  try {
    const { tournamentId, teamAId, teamBId, scheduledAt, venue, scorerId } = req.body;

    const tournament = await Tournament.findById(tournamentId);
    if (!tournament) {
      return next(new AppError('Tournament not found', 404));
    }

    if (
      req.user.role !== 'admin' &&
      tournament.organiser.toString() !== req.user._id.toString()
    ) {
      return next(new AppError('Only the tournament organiser or admin can schedule matches', 403));
    }

    if (teamAId === teamBId) {
      return next(new AppError('Team A and Team B must be different teams', 400));
    }

    const [teamA, teamB] = await Promise.all([
      Team.findOne({ _id: teamAId, tournament: tournamentId }),
      Team.findOne({ _id: teamBId, tournament: tournamentId }),
    ]);

    if (!teamA || !teamB) {
      return next(new AppError('Both teams must belong to the selected tournament', 400));
    }

    const match = await Match.create({
      tournament: tournamentId,
      teamA: teamAId,
      teamB: teamBId,
      scheduledAt,
      venue: venue || tournament.location,
      scorer: scorerId || null,
    });

    const populatedMatch = await Match.findById(match._id)
      .populate('tournament', 'name sport')
      .populate('teamA', 'name shortCode')
      .populate('teamB', 'name shortCode');

    res.status(201).json({ success: true, data: populatedMatch });
  } catch (error) {
    next(error);
  }
};

const getMatches = async (req, res, next) => {
  try {
    const { tournamentId, status } = req.query;
    const filter = {};
    if (tournamentId) filter.tournament = tournamentId;
    if (status && ['upcoming', 'live', 'completed'].includes(status)) {
      filter.status = status;
    }

    const matches = await Match.find(filter)
      .populate('tournament', 'name sport')
      .populate('teamA', 'name shortCode')
      .populate('teamB', 'name shortCode')
      .populate('winner', 'name shortCode')
      .sort({ scheduledAt: -1 });

    res.status(200).json({ success: true, count: matches.length, data: matches });
  } catch (error) {
    next(error);
  }
};

const getMatchById = async (req, res, next) => {
  try {
    const match = await Match.findById(req.params.id)
      .populate('tournament', 'name sport location pointsConfig')
      .populate('teamA', 'name shortCode captainName')
      .populate('teamB', 'name shortCode captainName')
      .populate('winner', 'name shortCode')
      .populate('lastUpdatedBy', 'name role');

    if (!match) {
      return next(new AppError('Match not found', 404));
    }

    res.status(200).json({ success: true, data: match });
  } catch (error) {
    next(error);
  }
};

const updateMatchScore = async (req, res, next) => {
  try {
    const { scoreA, scoreB, detailA, detailB, status, isDraw, resultSummary } = req.body;
    const match = await Match.findById(req.params.id);

    if (!match) {
      return next(new AppError('Match not found', 404));
    }

    if (scoreA !== undefined) match.scoreA = Number(scoreA);
    if (scoreB !== undefined) match.scoreB = Number(scoreB);
    if (detailA !== undefined) match.detailA = detailA;
    if (detailB !== undefined) match.detailB = detailB;
    if (status && ['upcoming', 'live', 'completed'].includes(status)) {
      match.status = status;
    }
    if (resultSummary !== undefined) match.resultSummary = resultSummary;

    if (match.status === 'completed') {
      if (isDraw || match.scoreA === match.scoreB) {
        match.isDraw = true;
        match.winner = null;
      } else {
        match.isDraw = false;
        match.winner = match.scoreA > match.scoreB ? match.teamA : match.teamB;
      }
    } else {
      match.isDraw = false;
      match.winner = null;
    }

    match.lastUpdatedBy = req.user._id;
    await match.save();

    const updatedMatch = await Match.findById(match._id)
      .populate('tournament', 'name sport location')
      .populate('teamA', 'name shortCode')
      .populate('teamB', 'name shortCode')
      .populate('winner', 'name shortCode')
      .populate('lastUpdatedBy', 'name role');

    const io = req.app.get('io');
    if (io) {
      io.to(`match:${match._id}`).emit('scoreUpdated', updatedMatch);
      io.to(`tournament:${match.tournament}`).emit('tournamentMatchUpdated', updatedMatch);
    }

    res.status(200).json({ success: true, data: updatedMatch });
  } catch (error) {
    next(error);
  }
};

module.exports = { createMatch, getMatches, getMatchById, updateMatchScore };
