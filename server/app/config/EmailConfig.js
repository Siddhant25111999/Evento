// const dotenv=require('dotenv')
// dotenv.config()
// const nodemailer = require('nodemailer');

// let transporter = nodemailer.createTransport({
//     host: process.env.EMAIL_HOST || 'smtp.gmail.com',
//     port: process.env.EMAIL_PORT || 587,
//     secure: false, // true for 465, false for other ports
//     auth: {
//       user: process.env.EMAIL_USER , // Admin Gmail ID
//       pass: process.env.EMAIL_PASS , // Admin Gmail Password
//     },
//     tls: {
//       rejectUnauthorized: false
//     }
//   })
  
//   module.exports= transporter



const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
  service: "gmail", // or "smtp.mailtrap.io" etc
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

module.exports = transporter;
