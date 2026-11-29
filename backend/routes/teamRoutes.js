const express = require('express');
const { createTeam, getTeamsByTournament, getTeamById } = require('../controllers/teamController');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/', getTeamsByTournament);
router.get('/:id', getTeamById);
router.post('/', protect, authorize('organiser', 'admin'), createTeam);

module.exports = router;
