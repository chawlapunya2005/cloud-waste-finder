const express = require('express');
const {
  runAnalysis,
  getRecommendations,
  updateRecommendationStatus,
} = require('../controllers/recommendationController');

const router = express.Router();

router.get('/', getRecommendations);
router.post('/analyze', runAnalysis);
router.patch('/:id', updateRecommendationStatus);

module.exports = router;