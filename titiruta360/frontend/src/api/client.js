import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  timeout: 8000,
  headers: { 'Content-Type': 'application/json' }
})

export const vehiclesApi = {
  getAll: (route) => api.get('/vehicles', { params: route ? { route } : {} }),
}

export const routesApi = {
  getAll: () => api.get('/routes'),
}

export const faresApi = {
  getAll: (route_id) => api.get('/fares', { params: route_id ? { route_id } : {} }),
  calculate: (route_id, passenger_type) => api.post('/fares/calculate', { route_id, passenger_type }),
}

export const reportsApi = {
  getAll:   (status) => api.get('/reports', { params: status ? { status } : {} }),
  create:   (data)   => api.post('/reports', data),
  updateStatus: (id, status, notes) => api.patch(`/reports/${id}/status`, { status, notes }),
  getStats: () => api.get('/reports/stats/summary'),
}

export const intermodalApi = {
  plan:         (data)        => api.post('/intermodal/plan', data),
  getOrigins:   ()            => api.get('/intermodal/origins'),
  getDests:     ()            => api.get('/intermodal/destinations'),
}

export const schedulesApi = {
  getAll: () => api.get('/schedules'),
}

export const dashboardApi = {
  getStats: () => api.get('/dashboard/stats'),
}

export default api
