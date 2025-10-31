var express = require('express');
var router = express.Router();

/* GET About page. */
router.get('/', (req, res) => {
  res.render('about', { 
    title: 'About', 
    author: 'Alec' 
  });
});

module.exports = router;