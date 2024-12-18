const aiSocketEndpoint = [
  {
    title: 'Llama 3.1 8B',
    socket: {
      base: 'https://insocloud.com/llama',
      emmit: 'ask_question',
      chunk: 'response_chunk_received',
      response: 'response_received',
    },
    enabled: true,
    default: false,
    history: '/ason-ai/get-response-from-db/',
    delete: '/ason-ai/delete-single-response/',
  },
  {
    title: 'Gemma 2 9B',
    socket: {
      base: 'https://insocloud.com/gemma',
      emmit: 'gemma_ask_question',
      chunk: 'gemma_response_chunk_received',
      response: 'gemma_response_received',
    },
    enabled: true,
    default: false,
    history: '/gemma2-ai/get-all-response-by-userid/',
    delete: '/gemma2-ai/delete-single-response/',
  },
  {
    title: 'Mistral',
    socket: {
      base: 'https://insocloud.com/mistral',
      emmit: 'mistral_ask_question',
      chunk: 'mistral_response_chunk_received',
      response: 'mistral_response_received',
    },
    enabled: true,
    default: true,
    history: '/mistral-ai/get-all-response-by-userid/',
    delete: '/mistral-ai/delete-single-response/',
  },
];

module.exports = { aiSocketEndpoint };
