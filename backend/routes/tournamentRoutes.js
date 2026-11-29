const express = require('express');
const {
  createTournament,
  getTournaments,
  getAllTournamentsAdmin,
  getMyTournaments,
  getTournamentById,
  approveTournament,
  getPointsTable,
} = require('../controllers/tournamentController');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/', getTournaments);
router.get('/my', protect, authorize('organiser', 'admin'), getMyTournaments);
router.get('/admin/all', protect, authorize('admin'), getAllTournamentsAdmin);
router.post('/', protect, authorize('organiser', 'admin'), createTournament);
router.get('/:id', getTournamentById);
router.get('/:id/points-table', getPointsTable);
router.patch('/:id/approve', protect, authorize('admin'), approveTournament);

module.exports = router;
