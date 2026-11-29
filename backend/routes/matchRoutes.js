const express = require('express');
const {
  createMatch,
  getMatches,
  getMatchById,
  updateMatchScore,
} = require('../controllers/matchController');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/', getMatches);
router.get('/:id', getMatchById);
router.post('/', protect, authorize('organiser', 'admin'), createMatch);
router.patch('/:id/score', protect, authorize('scorer', 'admin'), updateMatchScore);

module.exports = router;
