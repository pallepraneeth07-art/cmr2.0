const express = require('express');
const router = express.Router();
const { seedDemoData } = require('../services/seeder');

router.post('/seed', async (req, res) => {
  try {
    const result = await seedDemoData({ force: Boolean(req.body?.force) });
    return res.json(result);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

module.exports = router;
