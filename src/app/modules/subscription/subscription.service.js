// const SubscriptionModel = require("./subscription.model");
// const UserModel = require("../auth/auth.model");
// const stripe = require("stripe")(process.env.STRIPE_SECRET_KEY);
// const endpointSecret = process.env.WEBHOOK_SIGNING_SECRET;


// module.exports.createStripeSession = async (userEmail) => {
//     let customer;
//     const auth0UserId = userEmail;
  
//     const existingCustomers = await stripe.customers.list({
//       email: userEmail,
//       limit: 1,
//     });
  
//     if (existingCustomers.data.length > 0) {
//       customer = existingCustomers.data[0];
  
//       const subscriptions = await stripe.subscriptions.list({
//         customer: customer.id,
//         status: "active",
//         limit: 1,
//       });
  
//       if (subscriptions.data.length > 0) {
//         const stripeSession = await stripe.billingPortal.sessions.create({
//           customer: customer.id,
//           return_url: "http://localhost:3000",  //http://localhost:3000/
//         });
//         // console.log("stripeSession url",stripeSession.url)
//         throw new Error({ redirectUrl: stripeSession.url });
//       }
//     } else {
//       customer = await stripe.customers.create({
//         email: userEmail,
//         metadata: {
//           userId: auth0UserId,  // Replace with actual Auth0 user ID
//         },
//       });
//     }
  
//     const session = await stripe.checkout.sessions.create({
//     //   success_url: "http://localhost:3000/success",
//     //   cancel_url: "http://localhost:3000/cancel",
//       success_url: "http://localhost:3000",
//       cancel_url: "http://localhost:3000",
//       payment_method_types: ["card"],
//       mode: "subscription",
//       billing_address_collection: "auto",
//       line_items: [
//         {
//           price_data: {
//             currency: "usd",
//             product_data: {
//               name: "inso",
//               description: "Get Unlimited AI response!",
//             },
//             unit_amount: 20000,
//             recurring: {
//               interval: "month",
//             },
//           },
//           quantity: 1,
//         },
//       ],
//       metadata: {
//         userId: auth0UserId,  // Replace with actual Auth0 user ID
//       },
//       customer: customer.id,
//     });
  
//     return session;
//   };
  
//   module.exports.constructStripeEvent = (payload, sig) => {
//     return stripe.webhooks.constructEvent(payload, sig, process.env.STRIPE_WEBHOOK_SECRET);
//   };
  
//   module.exports.getSubscriptionDetails = async (subscriptionId) => {
//     return await stripe.subscriptions.retrieve(subscriptionId);
//   };
  
//   module.exports.getCustomerDetails = async (customerId) => {
//     return await stripe.customers.retrieve(customerId);
//   };












const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);

module.exports.createStripeSession = async (userEmail, userId, plan, amount) => {
  let customer;

  // Check if the customer already exists
  const existingCustomers = await stripe.customers.list({
    email: userEmail,
    limit: 1,
  });

  if (existingCustomers.data.length > 0) {
    customer = existingCustomers.data[0];
    // console.log(customer, "customer")

    // Check if there are active subscriptions
    const subscriptions = await stripe.subscriptions.list({
      customer: customer.id,
      status: 'active',
      limit: 1,
    });

    if (subscriptions.data.length > 0) {
      // If there's an active subscription, create a billing portal session
      const stripeSession = await stripe.billingPortal.sessions.create({
        customer: customer.id,
        return_url: 'https://insoai.netlify.app/', // Adjust the return URL as needed
      });

      // return { redirectUrl: "Already paid for this month" };

      return { redirectUrl: stripeSession.url };    // cancel payment
    }
  } else {
    // Create a new customer if none exists
    customer = await stripe.customers.create({
      email: userEmail,
      metadata: {
        userId: userId, // Replace with actual Auth0 user ID
      },
    });
  }

  // Create a new checkout session for subscriptions
  const session = await stripe.checkout.sessions.create({
    success_url: `https://insoai.netlify.app`,
    // success_url: 'http://localhost:3000', // Adjust the success URL as needed
    cancel_url: 'https://insoai.netlify.app', // Adjust the cancel URL as needed
    payment_method_types: ['card'],
    mode: 'subscription',
    billing_address_collection: 'auto',
    line_items: [
      {
        price_data: {
          currency: 'usd',
          product_data: {
            name: plan,
            description: 'Get Unlimited AI response!',
          },
          unit_amount: amount * 100, // $200.00 (in cents)
          recurring: {
            interval: 'month',
          },
        },
        quantity: 1,
      },
    ],
    metadata: {
      userId: userId, // Replace with actual Auth0 user ID
    },
    customer: customer.id,
  });

  return { sessionId: session.id };
};
