import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:8000/api'
});

export const noticeAPI = {
  generate: (data) => api.post('/notice/generate', data)
};

export const eventAPI = {
  getAll: () => api.get('/events'),
  create: (data) => api.post('/events', data)
};

export const statsAPI = {
  analyze: (data) => api.post('/stats/analyze', data)
};

export default api;
