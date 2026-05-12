import axios from 'axios'

// Базова URL адреса API береться зі змінної середовища (.env файл)
// VITE_API_URL=http://localhost:3001
// Якщо змінна не задана — використовується localhost:3001 як запасний варіант
const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001'

// axios.create — створює окремий екземпляр axios з нашими налаштуваннями
// Перевага: не треба писати повну URL в кожному запиті — тільки шлях (/inventory)
const api = axios.create({
  baseURL: BASE_URL,
})

// Всі методи зібрані в одному об'єкті — єдина точка взаємодії з сервером
// Якщо змінюється API — міняємо тільки тут, а не по всьому коду
export const inventoryApi = {

  // Отримати список ВСІХ позицій
  // .then(r => r.data) — axios повертає об'єкт відповіді, нам потрібні тільки дані
  getAll: () => api.get('/inventory').then(r => r.data),

  // Отримати ОДНУ позицію за id
  // Шаблонний рядок `...${id}` підставляє id в URL
  getById: (id) => api.get(`/inventory/${id}`).then(r => r.data),

  // Створити нову позицію
  // Приймає FormData — спеціальний об'єкт для передачі файлів
  // Content-Type: multipart/form-data — вказуємо що відправляємо файл
  create: (formData) =>
    api.post('/register', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }).then(r => r.data),

  // Оновити текстові дані (назву і опис)
  // Content-Type: application/json — звичайний JSON, без файлів
  updateInfo: (id, data) =>
    api.put(`/inventory/${id}`, data, {
      headers: { 'Content-Type': 'application/json' },
    }).then(r => r.data),

  // Оновити тільки фото — окремий метод бо окремий ендпоінт на сервері
  // Content-Type: multipart/form-data — передаємо файл
  updatePhoto: (id, formData) =>
    api.put(`/inventory/${id}/photo`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }).then(r => r.data),

  // Видалити позицію за id
  delete: (id) => api.delete(`/inventory/${id}`).then(r => r.data),

  // Будує URL для отримання фото конкретної позиції
  // Використовується напряму в <img src={inventoryApi.getPhotoUrl(id)} />
  // Браузер сам робить GET запит на цю адресу
  getPhotoUrl: (id) => `${BASE_URL}/inventory/${id}/photo`,
}