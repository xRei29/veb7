import axios from 'axios'

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001'

const api = axios.create({
  baseURL: BASE_URL,
})

export const inventoryApi = {
  // GET /inventory
  getAll: () => api.get('/inventory').then(r => r.data),

  // GET /inventory/:id
  getById: (id) => api.get(`/inventory/${id}`).then(r => r.data),

  // POST /register  (multipart/form-data)
  create: (formData) =>
    api.post('/register', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }).then(r => r.data),

  // PUT /inventory/:id  (JSON)
  updateInfo: (id, data) =>
    api.put(`/inventory/${id}`, data, {
      headers: { 'Content-Type': 'application/json' },
    }).then(r => r.data),

  // PUT /inventory/:id/photo  (multipart/form-data)
  updatePhoto: (id, formData) =>
    api.put(`/inventory/${id}/photo`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }).then(r => r.data),

  // DELETE /inventory/:id
  delete: (id) => api.delete(`/inventory/${id}`).then(r => r.data),

  // Helper: build photo URL
  getPhotoUrl: (id) => `${BASE_URL}/inventory/${id}/photo`,
}
