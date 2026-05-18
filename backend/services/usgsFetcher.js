const axios = require('axios');
const cron = require('node-cron');
const Alert = require('../models/Alert');

// We use the USGS API for Earthquakes >= 2.5 magnitude in the past hour
const USGS_API_URL = 'https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/2.5_hour.geojson';

const startUsgsCron = (io) => {
  // Run this task every 5 minutes
  cron.schedule('*/5 * * * *', async () => {
    console.log('Fetching live earthquake data from USGS...');
    try {
      const response = await axios.get(USGS_API_URL);
      const features = response.data.features;

      if (!features || features.length === 0) {
        console.log('No new significant earthquakes in the past hour.');
        return;
      }

      for (let feature of features) {
        const externalId = feature.id;
        const mag = feature.properties.mag;
        const place = feature.properties.place;
        const time = new Date(feature.properties.time);
        
        // GeoJSON uses [longitude, latitude, depth]
        const lng = feature.geometry.coordinates[0];
        const lat = feature.geometry.coordinates[1];

        // Check if we already saved this earthquake
        const existingAlert = await Alert.findOne({ externalId });
        
        if (!existingAlert) {
          // Determine Severity based on Magnitude
          let severity = 'Low';
          if (mag >= 6.0) severity = 'Critical';
          else if (mag >= 5.0) severity = 'High';
          else if (mag >= 4.0) severity = 'Moderate';

          const newAlert = new Alert({
            title: `M ${mag} Earthquake - ${place}`,
            type: 'Earthquake',
            severity,
            description: `Automated alert from USGS. Magnitude ${mag} earthquake detected at ${time.toLocaleString()}.`,
            location: { lat, lng },
            status: 'Active',
            externalId // Ensures we don't save duplicates
          });

          const savedAlert = await newAlert.save();
          console.log(`New earthquake alert broadcasted: ${savedAlert.title}`);
          
          // Broadcast to all connected frontend clients
          io.emit('new_alert', savedAlert);
        }
      }
    } catch (error) {
      console.error('Error fetching USGS data:', error.message);
    }
  });
};

module.exports = startUsgsCron;
