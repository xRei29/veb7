const express = require('express')
const cors = require('cors')
const multer = require('multer')
const path = require('path')
const fs = require('fs')
const { v4: uuidv4 } = require('uuid')

const app = express()
const PORT = 3001

// ── Папки для зберігання даних ──────────────────────────────────────────────

// Папка де зберігаються фото
const UPLOADS_DIR = path.join(__dirname, 'uploads')
// Файл де зберігаються всі позиції інвентарю (як проста база даних)
const DB_FILE = path.join(__dirname, 'db.json')

// Створюємо папку uploads якщо її не існує
if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true })
}

// Створюємо db.json з порожнім масивом якщо файл не існує
if (!fs.existsSync(DB_FILE)) {
  fs.writeFileSync(DB_FILE, JSON.stringify({ inventory: [] }, null, 2))
}

// ── Допоміжні функції для роботи з "базою даних" ────────────────────────────

// Читаємо всі позиції з JSON файлу
function readDB() {
  const raw = fs.readFileSync(DB_FILE, 'utf-8')
  return JSON.parse(raw)
}

// Зберігаємо зміни назад у JSON файл
function writeDB(data) {
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2))
}

// ── Налаштування multer для завантаження файлів ──────────────────────────────

// Вказуємо куди і з яким іменем зберігати завантажені фото
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, UPLOADS_DIR),
  filename: (req, file, cb) => {
    // Генеруємо унікальне ім'я файлу щоб уникнути конфліктів
    const ext = path.extname(file.originalname)
    cb(null, `${uuidv4()}${ext}`)
  }
})

// Фільтр — приймаємо тільки зображення
const fileFilter = (req, file, cb) => {
  if (file.mimetype.startsWith('image/')) {
    cb(null, true)
  } else {
    cb(new Error('Дозволені тільки зображення'), false)
  }
}

const upload = multer({ storage, fileFilter, limits: { fileSize: 10 * 1024 * 1024 } }) // макс 10MB

// ── Middleware ────────────────────────────────────────────────────────────────

// CORS — дозволяємо запити з фронтенду (localhost:5173)
app.use(cors({
  origin: ['http://localhost:5173', 'http://localhost:3000'],
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
}))

// Парсимо JSON тіло запитів
app.use(express.json())

// ── Маршрути (endpoints) ──────────────────────────────────────────────────────

// GET /inventory — отримати список всього інвентарю
app.get('/inventory', (req, res) => {
  const db = readDB()
  res.json(db.inventory)
})

// GET /inventory/:id — отримати одну позицію за id
app.get('/inventory/:id', (req, res) => {
  const db = readDB()
  const item = db.inventory.find(i => i.id === req.params.id)

  if (!item) {
    return res.status(404).json({ message: 'Позицію не знайдено' })
  }

  res.json(item)
})

// GET /inventory/:id/photo — завантажити фото позиції
app.get('/inventory/:id/photo', (req, res) => {
  const db = readDB()
  const item = db.inventory.find(i => i.id === req.params.id)

  // Якщо позиція не знайдена або фото немає — повертаємо 404
  if (!item || !item.photo) {
    return res.status(404).json({ message: 'Фото не знайдено' })
  }

  const photoPath = path.join(UPLOADS_DIR, item.photo)

  // Перевіряємо чи файл фото реально існує на диску
  if (!fs.existsSync(photoPath)) {
    return res.status(404).json({ message: 'Файл фото не знайдено' })
  }

  // Відправляємо файл зображення клієнту
  res.sendFile(photoPath)
})

// POST /register — створити нову позицію інвентарю
// Приймає multipart/form-data (бо є файл фото)
app.post('/register', upload.single('photo'), (req, res) => {
  const { inventory_name, description } = req.body

  // Валідація — назва обов'язкова
  if (!inventory_name || !inventory_name.trim()) {
    // Якщо фото вже завантажилось але валідація не пройшла — видаляємо файл
    if (req.file) fs.unlinkSync(req.file.path)
    return res.status(400).json({ message: "Назва інвентарю обов'язкова" })
  }

  const db = readDB()

  // Створюємо новий об'єкт позиції
  const newItem = {
    id: uuidv4(),                              // Унікальний ідентифікатор
    inventory_name: inventory_name.trim(),
    description: description?.trim() || '',
    photo: req.file ? req.file.filename : null, // Зберігаємо тільки ім'я файлу
    createdAt: new Date().toISOString(),
  }

  db.inventory.push(newItem)
  writeDB(db)

  // Повертаємо створену позицію зі статусом 201 (Created)
  res.status(201).json(newItem)
})

// PUT /inventory/:id — оновити текстові дані (назву та опис)
// Приймає application/json
app.put('/inventory/:id', (req, res) => {
  const db = readDB()
  const index = db.inventory.findIndex(i => i.id === req.params.id)

  if (index === -1) {
    return res.status(404).json({ message: 'Позицію не знайдено' })
  }

  const { inventory_name, description } = req.body

  if (!inventory_name || !inventory_name.trim()) {
    return res.status(400).json({ message: "Назва обов'язкова" })
  }

  // Оновлюємо тільки текстові поля, фото не чіпаємо
  db.inventory[index] = {
    ...db.inventory[index],
    inventory_name: inventory_name.trim(),
    description: description?.trim() || '',
    updatedAt: new Date().toISOString(),
  }

  writeDB(db)
  res.json(db.inventory[index])
})

// PUT /inventory/:id/photo — оновити тільки фото позиції
// Приймає multipart/form-data
app.put('/inventory/:id/photo', upload.single('photo'), (req, res) => {
  const db = readDB()
  const index = db.inventory.findIndex(i => i.id === req.params.id)

  if (index === -1) {
    if (req.file) fs.unlinkSync(req.file.path)
    return res.status(404).json({ message: 'Позицію не знайдено' })
  }

  if (!req.file) {
    return res.status(400).json({ message: 'Файл не завантажено' })
  }

  // Видаляємо старе фото з диску щоб не засмічувати папку
  const oldPhoto = db.inventory[index].photo
  if (oldPhoto) {
    const oldPath = path.join(UPLOADS_DIR, oldPhoto)
    if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath)
  }

  // Зберігаємо нове ім'я файлу
  db.inventory[index].photo = req.file.filename
  db.inventory[index].updatedAt = new Date().toISOString()

  writeDB(db)
  res.json(db.inventory[index])
})

// DELETE /inventory/:id — видалити позицію
app.delete('/inventory/:id', (req, res) => {
  const db = readDB()
  const index = db.inventory.findIndex(i => i.id === req.params.id)

  if (index === -1) {
    return res.status(404).json({ message: 'Позицію не знайдено' })
  }

  // Видаляємо фото з диску разом з позицією
  const item = db.inventory[index]
  if (item.photo) {
    const photoPath = path.join(UPLOADS_DIR, item.photo)
    if (fs.existsSync(photoPath)) fs.unlinkSync(photoPath)
  }

  // Видаляємо позицію з масиву
  db.inventory.splice(index, 1)
  writeDB(db)

  res.json({ message: 'Позицію видалено', id: req.params.id })
})

// ── Запуск сервера ────────────────────────────────────────────────────────────

app.listen(PORT, () => {
  console.log(`✅ Сервер запущено: http://localhost:${PORT}`)
  console.log(`📦 Інвентар: GET http://localhost:${PORT}/inventory`)
})
