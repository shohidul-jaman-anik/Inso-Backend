const express = require('express');
const router = express.Router();

const authRoute = require('../../app/modules/auth/auth.route');
const adminRoute = require('../../app/modules/admin/admin.route');
const forumRoute = require('../../app/modules/forum/forum.route');
const paymentRoute = require('../../app/modules/payment/payment.route');
const noteRoute = require('../../app/modules/notes/notes.route');
const taskRoute = require('../../app/modules/task/task.route');
const chatRoute = require('../../app/modules/chat/chat.route');
const messageRoute = require('../../app/modules/message/message.route');
const notificationRoute = require('../../app/modules/notification/notification.route');
const streamingRoute = require('../../app/modules/streaming/streaming.route');
const dataCenterAiRoute = require('../modules/dataCenterAi/dataCenterAi.route');
const gemma2AiRoute = require('../modules/gemma2/gemma2.route');
const mistralAiRoute = require('../modules/mistral/mistral.route');
const smaugAiRoute = require('../modules/smaugAi/smaugAi.route');
const suggestionAndReportRoute = require('../modules/suggestionsAndReport/suggestionsAndReport.route');
const contactRoute = require('../modules/contact/contact.route');
const marketingRoute = require('../modules/marketing/marketing.route');
const friendConnectRoute = require('../modules/FriendConnect/friendConnect.route');
const subscriptionRoute = require('../modules/subscription/subscription.route');
const aiSocketEndpoint = require('../modules/aiModelServices/aiModel.route');


const moduleRoutes = [
  {
    path: '/auth',
    route: authRoute,
  },
  {
    path: '/admin/activity',
    route: adminRoute,
  },
  {
    path: '/blog',
    route: forumRoute,
  },
  {
    path: '/payment',
    route: paymentRoute,
  },
  {
    path: '/notification',
    route: notificationRoute,
  },
  {
    path: '/note',
    route: noteRoute,
  },
  {
    path: '/task',
    route: taskRoute,
  },
  {
    path: '/chat',
    route: chatRoute,
  },
  {
    path: '/message',
    route: messageRoute,
  },
  {
    path: '/streaming',
    route: streamingRoute,
  },
  {
    path: '/ason-ai',
    route: dataCenterAiRoute,
  },
  {
    path: '/gemma2-ai',
    route: gemma2AiRoute,
  },
  {
    path: '/mistral-ai',
    route: mistralAiRoute,
  },
  {
    path: '/ason-ai/smaug',
    route: smaugAiRoute,
  },
  {
    path: '/suggestion-and-report',
    route: suggestionAndReportRoute,
  },
  {
    path: '/contact',
    route: contactRoute,
  },
  {
    path: '/marketing',
    route: marketingRoute,
  },
  {
    path: '/friend-connect',
    route: friendConnectRoute,
  },
  {
    path: '/stripe',
    route: subscriptionRoute,
  },
  {
    path: '/socket-endpoint',
    route: aiSocketEndpoint,
  },
];

moduleRoutes.forEach(route => router.use(route.path, route.route));

module.exports = router;
