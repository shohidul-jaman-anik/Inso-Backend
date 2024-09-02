// const Subscription = require("./subscription.model");
// const UserModel = require("../auth/auth.model");
// const stripe = require("stripe")(process.env.STRIPE_SECRET_KEY);
// const subscriptionService = require("./subscription.service");

// module.exports.createStripeSession = async (req, res) => {
//   try {
//     // const userEmail = "admin@gmail.com";
//     const userEmail = req.body.email;
//     const session = await subscriptionService.createStripeSession(userEmail);
//     console.log(session)

//     return res.json({ id: session.id });
//   } catch (error) {
//     res.status(500).json({ message: error.message });
//   }
// };

// module.exports.handleWebhook = async (req, res) => {
//   const payload = req.body;
//   const sig = req.headers["stripe-signature"];
//   let event;

//   try {
//     event = subscriptionService.constructStripeEvent(payload, sig);
//   } catch (err) {
//     return res.status(400).send(`Webhook Error: ${err.message}`);
//   }

//   if (event.type === "invoice.payment_succeeded") {
//     const invoice = event.data.object;

//     const subscription = await subscriptionService.getSubscriptionDetails(invoice.subscription);
//     const customer = await subscriptionService.getCustomerDetails(invoice.customer);

//     if (invoice.billing_reason === "subscription_create") {
//       // Create new subscription document
//       const newSubscription = new Subscription({
//         userId: customer?.metadata?.userId,
//         stripeSubscriptionId: invoice.subscription,
//         currentPeriodEnd: subscription.current_period_end * 1000, // Convert to milliseconds
//         status: subscription.status,
//       });

//       try {
//         const result = await newSubscription.save();
//         console.log(`A document was inserted with the _id: ${result._id}`);
//       } catch (error) {
//         console.error('Error saving subscription:', error.message);
//       }
//     } else if (
//       invoice.billing_reason === "subscription_cycle" ||
//       invoice.billing_reason === "subscription_update"
//     ) {
//       // Update existing subscription document
//       const filter = { userId: customer?.metadata?.userId, stripeSubscriptionId: invoice.subscription };
//       const updateDoc = {
//         currentPeriodEnd: subscription.current_period_end * 1000, // Convert to milliseconds
//         status: subscription.status,
//       };

//       try {
//         const result = await Subscription.findOneAndUpdate(filter, updateDoc, { new: true });
//         if (!result) {
//           console.log("No documents matched the query. Document not updated");
//         } else {
//           console.log("Successfully updated the document");
//         }
//       } catch (error) {
//         console.error('Error updating subscription:', error.message);
//       }
//     }
//   }

//   if (event.type === "customer.subscription.updated") {
//     const subscription = event.data.object;
//     const filter = { stripeSubscriptionId: subscription.id };
//     const updateDoc = {
//       status: subscription.status,
//       cancelAtPeriodEnd: subscription.cancel_at_period_end,
//     };

//     try {
//       const result = await Subscription.findOneAndUpdate(filter, updateDoc, { new: true });
//       if (!result) {
//         console.log("No documents matched the query. Document not updated");
//       } else {
//         console.log("Successfully updated the subscription status");
//       }
//     } catch (error) {
//       console.error('Error updating subscription status:', error.message);
//     }
//   }

//   res.status(200).end();
// };


















const Subscription = require("./subscription.model");
const UserModel = require("../auth/auth.model");
const stripe = require("stripe")(process.env.STRIPE_SECRET_KEY);
const endpointSecret = process.env.STRIPE_WEBHOOK_SECRET;
const subscriptionService = require("./subscription.service");

module.exports.createStripeSession = async (req, res) => {
  try {
    const { userEmail, userId, plan, amount } = req.body;
    console.log({userEmail}, {userId}, {plan}, {amount})
    // const userEmail = req.body.email;
    const session = await subscriptionService.createStripeSession(userEmail, userId, plan, amount);
    console.log(session)

    if (session.redirectUrl) {
      return res.json({ redirectUrl: session.redirectUrl });
    }
    
    if (session.sessionId) {
      return res.json({ sessionId: session.sessionId });
    }

    return res.status(400).json({ message: 'Failed to create Stripe session' });
  } catch (error) {
    console.error('Error creating Stripe session:', error.message);
    res.status(500).json({ message: error.message });
  }
};

module.exports.handleWebhook = async (req, res) => {
  const payload = req.body;
  console.log(payload, "payload webhook")
  const sig = req.headers["stripe-signature"];
  let event;

  try {
    event = stripe.webhooks.constructEvent(payload, sig, endpointSecret);
  } catch (err) {
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  switch (event.type) {
    case "invoice.payment_succeeded":
      await handlePaymentSucceeded(event.data.object);
      break;
    case "customer.subscription.updated":
      await handleSubscriptionUpdated(event.data.object);
      break;
    // Add other event types as needed
    default:
      console.log(`Unhandled event type ${event.type}`);
  }

  res.status(200).end();
};

const handlePaymentSucceeded = async (invoice) => {
  const subscription = await stripe.subscriptions.retrieve(invoice.subscription);
  const customer = await stripe.customers.retrieve(invoice.customer);

  const filter = { userId: customer.metadata.userId, stripeSubscriptionId: invoice.subscription };
  const updateDoc = {
    currentPeriodEnd: new Date(invoice.current_period_end * 1000),
    status: subscription.status,
  };

  try {
    const existingSubscription = await Subscription.findOneAndUpdate(filter, updateDoc, { new: true, upsert: true });
    console.log(`Subscription updated: ${existingSubscription._id}`);
    
    // Update user payment status
    await UserModel.findByIdAndUpdate(customer.metadata.userId, {
      paymentStatus: 'active'
    });
  } catch (error) {
    console.error('Error updating subscription:', error.message);
  }
};

const handleSubscriptionUpdated = async (subscription) => {
  const filter = { stripeSubscriptionId: subscription.id };
  const updateDoc = {
    status: subscription.status,
    cancelAtPeriodEnd: subscription.cancel_at_period_end,
  };

  try {
    const result = await Subscription.findOneAndUpdate(filter, updateDoc, { new: true });
    if (!result) {
      console.log("No documents matched the query. Document not updated");
    } else {
      console.log("Successfully updated the subscription status");
      
      // Update user payment status
      const userUpdate = subscription.status === 'active' ? 'active' : 'inactive';
      await UserModel.findByIdAndUpdate(result.userId, {
        paymentStatus: userUpdate
      });
    }
  } catch (error) {
    console.error('Error updating subscription status:', error.message);
  }
};
