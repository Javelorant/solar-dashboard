/**
 * AWS Bedrock Nova Integration (stub)
 * When you're ready to plug in real AI:
 *   1. npm install @aws-sdk/client-bedrock-runtime
 *   2. Add your AWS creds to backend/.env
 *   3. Replace getMockPredictions() in novaService.js with callNova() below
 */

// Example of what the real call looks like:
//
// const { BedrockRuntimeClient, InvokeModelCommand } = require('@aws-sdk/client-bedrock-runtime');
//
// async function callNova(prompt) {
//   const client = new BedrockRuntimeClient({ region: process.env.AWS_REGION });
//   const cmd = new InvokeModelCommand({
//     modelId: 'amazon.nova-pro-v1:0',
//     contentType: 'application/json',
//     accept: 'application/json',
//     body: JSON.stringify({
//       messages: [{ role: 'user', content: prompt }],
//       max_tokens: 2000,
//       temperature: 0.1,
//     }),
//   });
//   const res = await client.send(cmd);
//   const body = JSON.parse(new TextDecoder().decode(res.body));
//   return body.content[0].text;
// }

module.exports = {};
