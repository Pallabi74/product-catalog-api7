const path = require('path');
const fs = require('fs');
const express = require('express');
const productRoutes = require('./routes/products');
const errorHandler = require('./middleware/errorHandler');

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get('/', (req, res) => {
  const htmlPath = path.join(__dirname, '../public/index.html');
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.send(fs.readFileSync(htmlPath, 'utf8'));
});

app.use(express.static(path.join(__dirname, '../public')));
app.use('/', productRoutes);

app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok' });
});

app.use(errorHandler);

module.exports = app;
