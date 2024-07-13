const formData = require('form-data');
const Mailgun = require('mailgun.js');
const config = require('../../../../config');
const mailgun = new Mailgun(formData);
const mg = mailgun.client({ username: 'api', key: `${config.mailgun_key}` });

module.exports.sendMailWithMailGun = async  => {
//   const { sub, message, userEmail } = mailData;
//   console.log(sub, userEmail, 'testttttttttt');
conosle.log(config.mailgun_domain,'config.mailgun_domain}')
  mg.messages
    .create(`${config.mailgun_domain}`, {
      //   from: userEmail,
      //   to: `${config.mailgun_to}`,
      //   subject: sub,
      //   html: message,
      from: 'anik561460@gmail.com',
      to: ['mm@accesseconomy.com'],
      subject: 'Testing Email',
      html:`
        <html>
          <head>
            <style>
              body { font-family: Arial, sans-serif; }
              h1 { color: #333; }
              p { font-size: 14px; }
            </style>
          </head>
          <body>
            <h1>Testing some Mailgun awesomeness!</h1>
            <p>This is a test email sent via Mailgun.</p>
            <p>Thank you for reading!</p>
          </body>
        </html>
      `
    })
    .then(msg => console.log(msg)) // logs response data
    .catch(err => console.log(err)); // logs any error
};
