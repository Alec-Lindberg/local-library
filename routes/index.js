var express = require('express');
var router = express.Router();

/* GET home page. */
router.get('/', function(req, res, next) {
  res.render('index', { title: "Alec's Wicked Website" });
});

// Health check route
router.get('/health', (req, res) => {
  res.json({ status: 'ok', ts: Date.now() });
});

module.exports = router;

