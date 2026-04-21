const axios = require('axios');

const API_URL = 'http://localhost:5000/api/infrastructure/sensor-data';
const ASSETS = ['B001', 'D001', 'R001'];
const SENSORS = ['vibration', 'water_level', 'load_stress'];

const simulate = async () => {
  const assetId = ASSETS[Math.floor(Math.random() * ASSETS.length)];
  const sensorType = SENSORS[Math.floor(Math.random() * SENSORS.length)];
  const value = Math.floor(Math.random() * 100);

  console.log(`[SIMULATOR] Sending data for ${assetId}: ${sensorType} = ${value}`);
  
  try {
    await axios.post(API_URL, { assetId, sensorType, value });
  } catch (error) {
    console.error('Failed to send sensor data');
  }
};

// Send data every 5 seconds
setInterval(simulate, 5000);
console.log('IoT Simulator started...');
