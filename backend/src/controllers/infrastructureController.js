const blockchainService = require('../services/blockchainService');

// Mock data for initial development
let assets = [
  {
    id: 'B001',
    name: 'Freetown Bridge',
    type: 'bridge',
    status: 'safe',
    riskScore: 12,
    lastMaintenance: '2025-12-10',
    location: { lat: 8.484, lng: -13.234 }
  },
  {
    id: 'D001',
    name: 'Bumbuna Dam',
    type: 'dam',
    status: 'warning',
    riskScore: 65,
    lastMaintenance: '2024-05-15',
    location: { lat: 9.068, lng: -11.722 }
  },
  {
    id: 'R001',
    name: 'Peninsula Road',
    type: 'road',
    status: 'safe',
    riskScore: 5,
    lastMaintenance: '2026-01-20',
    location: { lat: 8.358, lng: -13.204 }
  }
];

let sensorDataStore = {};

exports.getAssets = (req, res) => {
  res.json(assets);
};

exports.getAssetDetails = (req, res) => {
  const asset = assets.find(a => a.id === req.params.id);
  if (!asset) return res.status(404).json({ error: 'Asset not found' });
  res.json(asset);
};

exports.postSensorData = async (req, res) => {
  const { assetId, sensorType, value } = req.body;
  
  if (!sensorDataStore[assetId]) sensorDataStore[assetId] = [];
  sensorDataStore[assetId].push({ sensorType, value, timestamp: Date.now() });

  // Mock AI Prediction logic
  let riskIncrease = 0;
  if (sensorType === 'vibration' && value > 75) riskIncrease = 15;
  if (sensorType === 'water_level' && value > 90) riskIncrease = 30;

  const assetIndex = assets.findIndex(a => a.id === assetId);
  if (assetIndex !== -1) {
    assets[assetIndex].riskScore = Math.min(100, assets[assetIndex].riskScore + riskIncrease);
    if (assets[assetIndex].riskScore > 80) assets[assetIndex].status = 'critical';
    else if (assets[assetIndex].riskScore > 50) assets[assetIndex].status = 'warning';
    else assets[assetIndex].status = 'safe';

    // Broadcast to frontend via socket.io
    req.io.emit('sensor-update', { 
        assetId, 
        sensorType, 
        value, 
        status: assets[assetIndex].status,
        riskScore: assets[assetIndex].riskScore 
    });

    // AI Prediction Integration
    try {
        // In a real scenario, this would be an axios call to the Python FastAPI service
        // const aiResponse = await axios.post(`${process.env.AI_API_URL}/predict`, { asset_id: assetId, sensor_type: sensorType, value });
        // riskIncrease = aiResponse.data.risk_score;
        
        console.log(`[AI SERVICE] Risk analysis complete for ${assetId}`);
    } catch (e) {
        console.warn('AI Service unavailable, using fallback logic');
    }

    // If critical, automatically log to blockchain
    if (assets[assetIndex].status === 'critical') {
        try {
            await blockchainService.logInfrastructureEvent(
                assetId, 
                'ANOMALY', 
                `Critical risk score ${assets[assetIndex].riskScore} detected for ${sensorType}: ${value}`,
                'DATA_HASH_STUB'
            );
        } catch (error) {
            console.error('Failed to log to blockchain:', error);
        }
    }
  }

  res.status(200).json({ success: true });
};

exports.getBlockchainLogs = async (req, res) => {
    try {
        const logs = await blockchainService.getAllLogs();
        res.json(logs);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch blockchain logs' });
    }
};

exports.postMaintenance = async (req, res) => {
    const { assetId, description } = req.body;
    
    try {
        await blockchainService.logInfrastructureEvent(
            assetId,
            'MAINTENANCE',
            description,
            'MAINT_HASH_STUB'
        );
        
        const assetIndex = assets.findIndex(a => a.id === assetId);
        if (assetIndex !== -1) {
            assets[assetIndex].lastMaintenance = new Date().toISOString().split('T')[0];
            assets[assetIndex].riskScore = Math.max(0, assets[assetIndex].riskScore - 20); // Maintenance reduces risk
            assets[assetIndex].status = assets[assetIndex].riskScore > 50 ? 'warning' : 'safe';
        }

        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ error: 'Blockchain logging failed' });
    }
};
