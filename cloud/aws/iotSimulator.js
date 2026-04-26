/**
 * AWS IoT Core Simulator (stub)
 * Publishes panel readings to IoT Core MQTT topics.
 * The backend's built-in simulationService.js handles local simulation.
 * Use this file when connecting real/remote devices via AWS IoT.
 *
 * Setup:
 *   1. npm install @aws-sdk/client-iot-data-plane
 *   2. Set AWS_IOT_ENDPOINT in backend/.env
 *   3. node iotSimulator.js --siteId=<id>
 */

// const { IoTDataPlaneClient, PublishCommand } = require('@aws-sdk/client-iot-data-plane');
// const client = new IoTDataPlaneClient({ region: process.env.AWS_REGION, endpoint: `https://${process.env.AWS_IOT_ENDPOINT}` });
//
// async function publish(panelId, payload) {
//   await client.send(new PublishCommand({
//     topic: `solar/panels/${panelId}/data`,
//     qos: 1,
//     payload: Buffer.from(JSON.stringify(payload)),
//   }));
// }

console.log('IoT Simulator stub — see comments for full implementation');
module.exports = {};
