const { getSummary } = require('../services/dashboardService');

const getDashboardSummary = async (req, res) => {
  try {
    const summary = await getSummary();
    res.json({
      success: true,
      data: summary,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch summary',
    });
  }
};

module.exports = { getDashboardSummary };