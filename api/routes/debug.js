const express = require('express');
const router = express.Router();

// health check
router.get('/test', (req, res) => {
  res.json('Hello World');
});

router.get('/rest', (req, res) => {
  res.json({ data: 'API working' });
});

module.exports = router;
