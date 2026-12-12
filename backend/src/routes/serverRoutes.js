const express = require('express');
const {
  getServers,
  getServerById,
  createServer,
  updateServer,
  deleteServer,
} = require('../controllers/serverController');

const router = express.Router();

router.route('/').get(getServers).post(createServer);
router.route('/:id').get(getServerById).put(updateServer).delete(deleteServer);

module.exports = router;