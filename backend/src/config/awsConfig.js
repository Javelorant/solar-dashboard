// AWS config stub — wire up real credentials when ready
// Replace USE_MOCK=true with actual Bedrock client when deploying to AWS

const USE_MOCK = false; // Set false + add AWS SDK when ready

module.exports = {
  USE_MOCK,
  REGION: process.env.AWS_REGION || 'us-east-1',
  BEDROCK_MODEL_ID: 'amazon.nova-pro-v1:0',
};
