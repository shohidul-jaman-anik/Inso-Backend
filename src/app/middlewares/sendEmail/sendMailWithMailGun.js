

const formData = require('form-data');
const Mailgun = require('mailgun.js');
const mailgun = new Mailgun(formData);
const mg = mailgun.client({username: 'api', key: process.env.MAILGUN_API_KEY || 'key-yourkeyhere'});

mg.messages.create('sandbox09963a2277214188b8d129bbc5d10ecb.mailgun.org', {
	from: "anikh499@gmail.com",
	to: ["test@example.com"],
	subject: "Hello",
	text: "Testing some Mailgun awesomeness!",
	html: "<h1>Testing some Mailgun awesomeness!</h1>"
})
.then(msg => console.log(msg)) // logs response data
.catch(err => console.log(err)); // logs any error




// var api_key = 'pubkey-cc7ed1d27b1061bc97fe2970ac230080';
// var domain = 'sandbox09963a2277214188b8d129bbc5d10ecb.mailgun.org';
// var mailgun = require('mailgun-js')({apiKey: api_key, domain: domain});
 
// var data = {
//   from: 'Excited User <me@samples.mailgun.org>',
//   to: 'anik561460@mail.com',
//   subject: 'Hello world!',
//   text: 'Testing some Mailgun awesomeness!'
// };
 
// mailgun.messages().send(data, function (error, body) {
//   console.log(body);
// });