const express = require('express');
const router = express.Router();
const infrastructureController = require('../controllers/infrastructureController');

// GET all assets
router.get('/assets', infrastructureController.getAssets);

// GET single asset details
router.get('/assets/:id', infrastructureController.getAssetDetails);

// POST new sensor data
router.post('/sensor-data', infrastructureController.postSensorData);

// GET blockchain logs
router.get('/blockchain-logs', infrastructureController.getBlockchainLogs);

// POST manual maintenance log (triggers blockchain entry)
router.post('/maintenance', infrastructureController.postMaintenance);

module.exports = router;
