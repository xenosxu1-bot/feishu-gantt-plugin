const express = require('express');
const path = require('path');

const frontendRouter = express.Router();

frontendRouter.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '../../frontend/index.html'));
});

frontendRouter.get('/h5', (req, res) => {
  res.sendFile(path.join(__dirname, '../../frontend/index.html'));
});

frontendRouter.get('/mobile', (req, res) => {
  res.sendFile(path.join(__dirname, '../../frontend/mobile.html'));
});

module.exports = frontendRouter;
