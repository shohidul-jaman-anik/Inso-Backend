// -------------------------------------------------------------------------
const socketIoClient = require('socket.io-client');

let llamaSocket; // Socket instance for /llama namespace
let gemmaSocket; // Socket instance for /gemma namespace

const SOCKET_SERVER_URL = 'http://localhost:8080';

const connectToNamespaces = () => {
  if (!llamaSocket) {
    llamaSocket = socketIoClient(`${SOCKET_SERVER_URL}/llama`, {
      transports: ['websocket'],
      reconnection: true,
    });
  }

  if (!gemmaSocket) {
    gemmaSocket = socketIoClient(`${SOCKET_SERVER_URL}/gemma`, {
      transports: ['websocket'],
      reconnection: true,
    });
  }
};

const getLlamaSocket = () => {
  connectToNamespaces();
  return llamaSocket;
};

const getGemmaSocket = () => {
  connectToNamespaces();
  return gemmaSocket;
};

module.exports = { getLlamaSocket, getGemmaSocket };

