const express = require('express');
const { getDashboardSummary } = require('../controllers/dashboardController');
const authenticate = require('../middlewares/authenticate');
const authorizeRoles = require('../middlewares/authorizeRoles');

const router = express.Router();

/**
 * @swagger
 * /api/dashboard/summary:
 *   get:
 *     summary: Get dashboard summary
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Dashboard summary data
 */
router.get('/summary', authenticate, authorizeRoles('ANALYST', 'ADMIN'), getDashboardSummary);

module.exports = router;