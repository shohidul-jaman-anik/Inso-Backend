const express = require('express');
const app = express();
const cors = require('cors');
const morgan = require('morgan');
const router = require('./src/app/routes/index');
const httpStatus = require('http-status');
require('dotenv').config();
const mongoose = require('mongoose');
const dotenv = require('dotenv').config();
const colors = require('colors');
const config = require('./config');
const helmet = require("helmet");
const toobusy = require('toobusy-js');
const globalErrorHandler = require('./src/app/middlewares/globalErrorHandler/globalErrorHandler');
const { logger } = require('./src/shared/logger');
const https = require('https')
const path = require('path')
const fs = require('fs')
const os = require('os');


// Detailed CORS configuration
const corsConfig = {
  origin: [
    'https://www.insoai.com',
    'https://insoai.netlify.app',
    'http://localhost:3000',
    'http://174.136.129.139',
    'http://174.136.129.139/api/v1'
  ],
  credentials: true,
  methods: ["GET", "POST", "DELETE", "PUT", "PATCH"],
  allowedHeaders: ["Origin", "X-Requested-With", "Content-Type", "Accept", "Authorization"],
  preflightContinue: false,
  optionsSuccessStatus: 204
};
app.use(cors(corsConfig))
app.options('*', cors(corsConfig))



// Middleware
app.use(cors());
app.use(express.json());
app.use(morgan('tiny'));
app.use(express.urlencoded({ extended: true }));
app.disable('x-powered-by');


// Middleware
app.use(express.json());
app.use(morgan('tiny'));
app.use(express.urlencoded({ extended: true }));
app.disable('x-powered-by');
// Enable trust proxy (For Rate-Limit)
app.set('trust proxy', 'loopback');

// Helmet middleware for security headers
app.use(helmet());

// Add more Helmet middleware with specific configurations
app.use(helmet.contentSecurityPolicy({
  directives: {
    defaultSrc: ["'self'"],
    scriptSrc: ["'self'", "'unsafe-inline'", 'cdnjs.cloudflare.com'],
    styleSrc: ["'self'", "'unsafe-inline'", 'fonts.googleapis.com'],
    fontSrc: ["'self'", 'fonts.gstatic.com'],
    imgSrc: ["'self'", 'data:'],
    connectSrc: ["'self'"],
    objectSrc: ["'none'"],
    upgradeInsecureRequests: [],
    blockAllMixedContent: [],
    frameAncestors: ["'none'"]
  }
}));

// Set Referrer Policy
app.use(helmet.referrerPolicy({ policy: 'same-origin' }));

// Frameguard to prevent clickjacking attacks
app.use(helmet.frameguard({ action: 'deny' }));

// Prevent MIME-sniffing
app.use(helmet.noSniff());

// Enable XSS Protection
app.use(helmet.xssFilter());

// Hide X-Powered-By header
app.use(helmet.hidePoweredBy());

// Disable etags
app.disable('etag');

// For Stop DOS Attack
app.use(function (req, res, next) {
  if (toobusy()) {
    res.send(503, 'Server too busy!');
  } else {
    next();
  }
});



mongoose
  .connect(config.database_local)
  .then(() => logger.info('Database connection successfully'))
  .catch(err => {
    logger.error('Error connecting to the database:', err);
    process.exit(1); // Exit the application on database connection error
  });

app.use('/api/v1', router);
// app.use('/images', express.static('images'));
app.use(globalErrorHandler);

// server
const port = config.port || 8080;


app.get('/', (req, res) => {
  res.send('Inso Ai is working! YaY!');
});




let privateKeyPath, certificatePath;
if (os.platform() === 'win32') {
  privateKeyPath = 'C:\\path\\to\\your\\certificate\\privkey.pem'; // Update this path
  certificatePath = 'C:\\path\\to\\your\\certificate\\fullchain.pem'; // Update this path
} else {
  privateKeyPath = '/etc/letsencrypt/live/insocloud.com/privkey.pem';
  certificatePath = '/etc/letsencrypt/live/insocloud.com/fullchain.pem';
}

const options = {
  key: fs.readFileSync(privateKeyPath),
  cert: fs.readFileSync(certificatePath)
};


// sslServer.listen(3443, () => {
//   console.log("Secure Server 🚀🗝️ on port 3443")
// })


app.listen(port, () => {
  console.log(`App is running on port ${port}`.yellow.bold);
});

// Handle Not Found
app.use((req, res) => {
  res.status(httpStatus.NOT_FOUND).json({
    success: false,
    message: 'Not found',
    errorMessages: [
      {
        path: req.originalUrl,
        message: 'Api not found',
      },
    ],
  });
});

module.exports = app;
