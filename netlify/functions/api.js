// Handler Netlify: Express dibungkus jadi fungsi serverless.
// Disk serverless hanya /tmp dan bersifat sementara, jadi DB & upload diarahkan ke sana.
process.env.DB_DIR = process.env.DB_DIR || '/tmp/walimurid/data';
process.env.UPLOAD_DIR = process.env.UPLOAD_DIR || '/tmp/walimurid/uploads';

const serverless = require('serverless-http');
const app = require('../../server');

module.exports.handler = serverless(app);
