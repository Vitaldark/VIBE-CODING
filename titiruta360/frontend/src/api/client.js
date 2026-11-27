import axios from 'axios'

const api = axios.create({ baseURL: '/api' })

export const vehiclesApi = {
  getAll: () => api.get('/vehicles'),
}

export const routesApi = {
  getAll: () => api.get('/routes'),
}

export const faresApi = {
  calculate: (routeId, passengerType) =>
    api.post('/fares/calculate', { routeId, passengerType }),
}

export const reportsApi = {
  getAll:       ()           => api.get('/reports'),
  create:       (data)       => api.post('/reports', data),
  updateStatus: (id, status) => api.patch(`/reports/${id}/status`, { status }),
}

export const schedulesApi = {
  getAll: () => api.get('/schedules'),
}

export const intermodalApi = {
  plan: (origin, destination, passengers) =>
    api.post('/intermodal/plan', { origin, destination, passengers }),
}

export const dashboardApi = {
  getStats: () => api.get('/dashboard/stats'),
}

export default api
