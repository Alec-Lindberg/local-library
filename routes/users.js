var express = require('express');
var router = express.Router();

/* GET users listing. */
router.get('/', function(req, res, next) {
  res.send('respond with a resource');
});
// routes/users.js
router.get('/profile', (req, res) => {
  res.send('User profile placeholder');
});

module.exports = router;
