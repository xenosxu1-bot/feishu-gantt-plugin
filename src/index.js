require('dotenv').config();
const express = require('express');
const bodyParser = require('body-parser');
const apiRoutes = require('./routes/api');
const webhookRoutes = require('./routes/webhook');
const frontendRoutes = require('./routes/frontend');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

app.use('/api', apiRoutes);
app.use('/webhook', webhookRoutes);

app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    service: 'feishu-gantt-chart-plugin'
  });
});

app.get('/info', (req, res) => {
  res.json({
    name: '飞书甘特图插件',
    version: '1.0.0',
    description: '项目管理甘特图工具',
    endpoints: {
      api: '/api',
      webhook: '/webhook',
      health: '/health'
    }
  });
});

app.use('/', frontendRoutes);

app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(500).json({
    code: -1,
    message: '服务器内部错误',
    error: err.message
  });
});

app.listen(PORT, () => {
  console.log(`🚀 飞书甘特图插件服务已启动`);
  console.log(`📍 服务地址: http://localhost:${PORT}`);
  console.log(`🔗 Webhook地址: http://localhost:${PORT}/webhook`);
  console.log(`📊 API地址: http://localhost:${PORT}/api`);
});

module.exports = app;
