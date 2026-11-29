const mongoose = require('mongoose');
const Tournament = require('../models/Tournament');
const Team = require('../models/Team');
const Match = require('../models/Match');
const { AppError } = require('../middleware/errorMiddleware');

const createTournament = async (req, res, next) => {
  try {
    const { name, sport, location, startDate, endDate, pointsConfig } = req.body;
    const tournament = await Tournament.create({
      name,
      sport,
      location,
      startDate,
      endDate,
      pointsConfig,
      organiser: req.user._id,
      status: req.user.role === 'admin' ? 'approved' : 'pending',
      approvedBy: req.user.role === 'admin' ? req.user._id : null,
    });

    res.status(201).json({ success: true, data: tournament });
  } catch (error) {
    next(error);
  }
};

const getTournaments = async (req, res, next) => {
  try {
    const { status, sport } = req.query;
    const filter = {};

    if (status) {
      filter.status = status;
    } else {
      filter.status = { $in: ['approved', 'completed'] };
    }

    if (sport && ['cricket', 'kabaddi', 'football'].includes(sport)) {
      filter.sport = sport;
    }

    const tournaments = await Tournament.find(filter)
      .populate('organiser', 'name email')
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, count: tournaments.length, data: tournaments });
  } catch (error) {
    next(error);
  }
};

const getAllTournamentsAdmin = async (req, res, next) => {
  try {
    const tournaments = await Tournament.find()
      .populate('organiser', 'name email role')
      .populate('approvedBy', 'name')
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, count: tournaments.length, data: tournaments });
  } catch (error) {
    next(error);
  }
};

const getMyTournaments = async (req, res, next) => {
  try {
    const tournaments = await Tournament.find({ organiser: req.user._id }).sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: tournaments.length, data: tournaments });
  } catch (error) {
    next(error);
  }
};

const getTournamentById = async (req, res, next) => {
  try {
    const tournament = await Tournament.findById(req.params.id)
      .populate('organiser', 'name email')
      .populate('approvedBy', 'name');

    if (!tournament) {
      return next(new AppError('Tournament not found', 404));
    }

    res.status(200).json({ success: true, data: tournament });
  } catch (error) {
    next(error);
  }
};

const approveTournament = async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!['approved', 'rejected', 'completed'].includes(status)) {
      return next(new AppError('Status must be approved, rejected, or completed', 400));
    }

    const tournament = await Tournament.findByIdAndUpdate(
      req.params.id,
      { status, approvedBy: req.user._id },
      { new: true, runValidators: true }
    );

    if (!tournament) {
      return next(new AppError('Tournament not found', 404));
    }

    res.status(200).json({ success: true, data: tournament });
  } catch (error) {
    next(error);
  }
};

// Unique Twist: Auto-generated points table (played, won, lost, drawn, points) using MongoDB Aggregation
const getPointsTable = async (req, res, next) => {
  try {
    const { id } = req.params;
    const tournament = await Tournament.findById(id);
    if (!tournament) {
      return next(new AppError('Tournament not found', 404));
    }

    const winPts = tournament.pointsConfig?.win ?? 2;
    const drawPts = tournament.pointsConfig?.draw ?? 1;
    const lossPts = tournament.pointsConfig?.loss ?? 0;

    const aggregatedStandings = await Match.aggregate([
      {
        $match: {
          tournament: new mongoose.Types.ObjectId(id),
          status: 'completed',
        },
      },
      {
        $project: {
          entries: [
            {
              team: '$teamA',
              scored: '$scoreA',
              conceded: '$scoreB',
              won: {
                $cond: [
                  { $and: [{ $eq: ['$isDraw', false] }, { $eq: ['$winner', '$teamA'] }] },
                  1,
                  0,
                ],
              },
              lost: {
                $cond: [
                  { $and: [{ $eq: ['$isDraw', false] }, { $eq: ['$winner', '$teamB'] }] },
                  1,
                  0,
                ],
              },
              drawn: { $cond: [{ $eq: ['$isDraw', true] }, 1, 0] },
            },
            {
              team: '$teamB',
              scored: '$scoreB',
              conceded: '$scoreA',
              won: {
                $cond: [
                  { $and: [{ $eq: ['$isDraw', false] }, { $eq: ['$winner', '$teamB'] }] },
                  1,
                  0,
                ],
              },
              lost: {
                $cond: [
                  { $and: [{ $eq: ['$isDraw', false] }, { $eq: ['$winner', '$teamA'] }] },
                  1,
                  0,
                ],
              },
              drawn: { $cond: [{ $eq: ['$isDraw', true] }, 1, 0] },
            },
          ],
        },
      },
      { $unwind: '$entries' },
      {
        $group: {
          _id: '$entries.team',
          played: { $sum: 1 },
          won: { $sum: '$entries.won' },
          lost: { $sum: '$entries.lost' },
          drawn: { $sum: '$entries.drawn' },
          scored: { $sum: '$entries.scored' },
          conceded: { $sum: '$entries.conceded' },
        },
      },
      {
        $addFields: {
          points: {
            $add: [
              { $multiply: ['$won', winPts] },
              { $multiply: ['$drawn', drawPts] },
              { $multiply: ['$lost', lossPts] },
            ],
          },
          scoreDiff: { $subtract: ['$scored', '$conceded'] },
        },
      },
      {
        $lookup: {
          from: 'teams',
          localField: '_id',
          foreignField: '_id',
          as: 'teamInfo',
        },
      },
      { $unwind: '$teamInfo' },
      {
        $project: {
          _id: 0,
          teamId: '$_id',
          teamName: '$teamInfo.name',
          shortCode: '$teamInfo.shortCode',
          played: 1,
          won: 1,
          lost: 1,
          drawn: 1,
          points: 1,
          scored: 1,
          conceded: 1,
          scoreDiff: 1,
        },
      },
      { $sort: { points: -1, won: -1, scoreDiff: -1, teamName: 1 } },
    ]);

    // Include registered teams with 0 completed matches
    const allTeams = await Team.find({ tournament: id }).lean();
    const standingsMap = new Map(
      aggregatedStandings.map((row) => [row.teamId.toString(), row])
    );

    const fullTable = [...aggregatedStandings];
    for (const team of allTeams) {
      if (!standingsMap.has(team._id.toString())) {
        fullTable.push({
          teamId: team._id,
          teamName: team.name,
          shortCode: team.shortCode,
          played: 0,
          won: 0,
          lost: 0,
          drawn: 0,
          points: 0,
          scored: 0,
          conceded: 0,
          scoreDiff: 0,
        });
      }
    }

    res.status(200).json({
      success: true,
      tournament: { id: tournament._id, name: tournament.name, sport: tournament.sport },
      data: fullTable,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createTournament,
  getTournaments,
  getAllTournamentsAdmin,
  getMyTournaments,
  getTournamentById,
  approveTournament,
  getPointsTable,
};
