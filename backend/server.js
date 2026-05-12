// ── Підключаємо бібліотеки ────────────────────────────────────────────────────
// express — головна бібліотека для створення веб-сервера
const express = require('express')
// cors — дозволяє фронтенду (порт 5173) робити запити до бекенду (порт 3001)
// Без cors браузер блокує такі запити з міркувань безпеки
const cors = require('cors')
// multer — бібліотека для обробки завантаження файлів (фото)
// Звичайний express не вміє приймати файли — для цього потрібен multer
const multer = require('multer')
// path — вбудований модуль Node.js для роботи зі шляхами до файлів
const path = require('path')
// fs — вбудований модуль Node.js для роботи з файловою системою (читання/запис файлів)
const fs = require('fs')
// uuid — генерує унікальні ідентифікатори (наприклад: "a1b2c3-d4e5-...")
// Використовуємо щоб кожна позиція мала унікальний id
const { v4: uuidv4 } = require('uuid')

// Створюємо екземпляр express-застосунку
const app = express()
// Порт на якому буде слухати сервер
const PORT = 3001

// ── Шляхи до важливих файлів ──────────────────────────────────────────────────
// __dirname — це папка де знаходиться поточний файл (server.js)
// Папка де зберігаються всі фото інвентарю
const UPLOADS_DIR = path.join(__dirname, 'uploads')
// Файл який виконує роль бази даних — зберігає всі позиції інвентарю
const DB_FILE = path.join(__dirname, 'db.json')

// Якщо папка uploads не існує — створюємо її автоматично при запуску сервера
if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true })
}
// Якщо файл db.json не існує — створюємо його з порожнім масивом інвентарю
if (!fs.existsSync(DB_FILE)) {
  fs.writeFileSync(DB_FILE, JSON.stringify({ inventory: [] }, null, 2))
}

// ── Функції для роботи з "базою даних" ───────────────────────────────────────
// Ці функції замінюють нам справжню базу даних (MySQL, MongoDB тощо)
// Замість складних SQL запитів ми просто читаємо і записуємо JSON файл

// Читає вміст db.json і повертає об'єкт з масивом inventory
function readDB() {
  const raw = fs.readFileSync(DB_FILE, 'utf-8') // читаємо файл як текст
  return JSON.parse(raw)                         // перетворюємо текст в JavaScript об'єкт
}

// Зберігає зміни назад у db.json
function writeDB(data) {
  // JSON.stringify перетворює об'єкт назад в текст
  // null, 2 — форматує з відступами щоб файл був читабельним
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2))
}

// ── Налаштування multer для збереження фото ──────────────────────────────────
// diskStorage — вказуємо що файли зберігаються на диску (а не в пам'яті)
const storage = multer.diskStorage({
  // destination — в яку папку зберігати файли
  destination: (req, file, cb) => cb(null, UPLOADS_DIR),
  // filename — як назвати файл при збереженні
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname) // беремо розширення (.jpg, .png тощо)
    cb(null, `${uuidv4()}${ext}`)               // генеруємо унікальне ім'я: "uuid.jpg"
  }
})

// fileFilter — перевіряємо що завантажують саме зображення а не інші файли
const fileFilter = (req, file, cb) => {
  if (file.mimetype.startsWith('image/')) {
    cb(null, true)  // дозволяємо файл
  } else {
    cb(new Error('Дозволені тільки зображення'), false) // відхиляємо файл
  }
}

// Створюємо multer з нашими налаштуваннями
// limits.fileSize — максимальний розмір файлу 10MB
const upload = multer({ storage, fileFilter, limits: { fileSize: 10 * 1024 * 1024 } })

// ── Middleware (проміжне програмне забезпечення) ──────────────────────────────
// Middleware — це функції які виконуються для кожного запиту перед тим як він
// потрапить до конкретного обробника маршруту

// Дозволяємо CORS запити з фронтенду
app.use(cors({
  origin: ['http://localhost:5173', 'http://localhost:3000'],
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
}))

// Дозволяємо серверу розуміти JSON в тілі запитів
// Без цього req.body буде undefined при PUT запитах
app.use(express.json())

// ── МАРШРУТИ (endpoints) ──────────────────────────────────────────────────────
// Кожен маршрут — це адреса + метод (GET/POST/PUT/DELETE)
// req — об'єкт запиту (що прийшло від клієнта)
// res — об'єкт відповіді (що відправляємо назад)

// ─────────────────────────────────────────────────────────────────────────────
// GET /inventory
// Повертає список ВСІХ позицій інвентарю
// Викликається коли фронтенд завантажує головну сторінку
// ─────────────────────────────────────────────────────────────────────────────
app.get('/inventory', (req, res) => {
  const db = readDB()              // читаємо db.json
  res.json(db.inventory)           // відправляємо масив позицій як JSON
})

// ─────────────────────────────────────────────────────────────────────────────
// GET /inventory/:id
// Повертає ОДНУ позицію за її унікальним id
// :id — це динамічний параметр, доступний через req.params.id
// ─────────────────────────────────────────────────────────────────────────────
app.get('/inventory/:id', (req, res) => {
  const db = readDB()
  // find — шукає перший елемент масиву який відповідає умові
  const item = db.inventory.find(i => i.id === req.params.id)

  // Якщо позиція не знайдена — повертаємо 404 (Not Found)
  if (!item) {
    return res.status(404).json({ message: 'Позицію не знайдено' })
  }

  res.json(item)
})

// ─────────────────────────────────────────────────────────────────────────────
// GET /inventory/:id/photo
// Відправляє файл фото для конкретної позиції
// Браузер використовує цей URL напряму в тегу <img src="...">
// ─────────────────────────────────────────────────────────────────────────────
app.get('/inventory/:id/photo', (req, res) => {
  const db = readDB()
  const item = db.inventory.find(i => i.id === req.params.id)

  // Перевіряємо чи існує позиція і чи є у неї фото
  if (!item || !item.photo) {
    return res.status(404).json({ message: 'Фото не знайдено' })
  }

  // Будуємо повний шлях до файлу фото на диску
  const photoPath = path.join(UPLOADS_DIR, item.photo)

  // Перевіряємо чи файл реально існує на диску
  if (!fs.existsSync(photoPath)) {
    return res.status(404).json({ message: 'Файл фото не знайдено' })
  }

  // sendFile відправляє файл клієнту — браузер отримає зображення
  res.sendFile(photoPath)
})

// ─────────────────────────────────────────────────────────────────────────────
// POST /register
// Створює НОВУ позицію інвентарю
// upload.single('photo') — multer обробляє одне поле з файлом під назвою 'photo'
// Після обробки файл доступний через req.file
// ─────────────────────────────────────────────────────────────────────────────
app.post('/register', upload.single('photo'), (req, res) => {
  // req.body містить текстові поля форми (inventory_name, description)
  const { inventory_name, description } = req.body

  // Валідація — назва обов'язкова
  if (!inventory_name || !inventory_name.trim()) {
    // Якщо файл вже завантажився але валідація не пройшла — видаляємо файл
    if (req.file) fs.unlinkSync(req.file.path)
    return res.status(400).json({ message: "Назва інвентарю обов'язкова" })
  }

  const db = readDB()

  // Створюємо об'єкт нової позиції
  const newItem = {
    id: uuidv4(),                               // унікальний id
    inventory_name: inventory_name.trim(),       // .trim() прибирає пробіли на початку і кінці
    description: description?.trim() || '',      // ?. — якщо description undefined, не буде помилки
    photo: req.file ? req.file.filename : null,  // зберігаємо тільки ім'я файлу, не повний шлях
    createdAt: new Date().toISOString(),         // дата створення
  }

  db.inventory.push(newItem)  // додаємо в масив
  writeDB(db)                 // зберігаємо в файл

  // 201 — статус "Created" (успішно створено)
  res.status(201).json(newItem)
})

// ─────────────────────────────────────────────────────────────────────────────
// PUT /inventory/:id
// Оновлює ТЕКСТОВІ ДАНІ позиції (назву і опис)
// Приймає звичайний JSON — без файлів
// ─────────────────────────────────────────────────────────────────────────────
app.put('/inventory/:id', (req, res) => {
  const db = readDB()
  // findIndex повертає індекс елемента в масиві (або -1 якщо не знайдено)
  const index = db.inventory.findIndex(i => i.id === req.params.id)

  if (index === -1) {
    return res.status(404).json({ message: 'Позицію не знайдено' })
  }

  const { inventory_name, description } = req.body

  if (!inventory_name || !inventory_name.trim()) {
    return res.status(400).json({ message: "Назва обов'язкова" })
  }

  // Spread оператор ... — копіюємо всі старі поля і перезаписуємо тільки змінені
  // Важливо: фото (photo) залишається незмінним — ми його не чіпаємо
  db.inventory[index] = {
    ...db.inventory[index],           // зберігаємо id, photo, createdAt
    inventory_name: inventory_name.trim(),
    description: description?.trim() || '',
    updatedAt: new Date().toISOString(),
  }

  writeDB(db)
  res.json(db.inventory[index])
})

// ─────────────────────────────────────────────────────────────────────────────
// PUT /inventory/:id/photo
// Оновлює ТІЛЬКИ ФОТО позиції — окремий ендпоінт
// Це окремо від текстових даних бо формат різний: тут multipart/form-data
// ─────────────────────────────────────────────────────────────────────────────
app.put('/inventory/:id/photo', upload.single('photo'), (req, res) => {
  const db = readDB()
  const index = db.inventory.findIndex(i => i.id === req.params.id)

  if (index === -1) {
    // Якщо позиція не знайдена — видаляємо щойно завантажений файл
    if (req.file) fs.unlinkSync(req.file.path)
    return res.status(404).json({ message: 'Позицію не знайдено' })
  }

  if (!req.file) {
    return res.status(400).json({ message: 'Файл не завантажено' })
  }

  // Видаляємо СТАРЕ фото з диску щоб не накопичувались непотрібні файли
  const oldPhoto = db.inventory[index].photo
  if (oldPhoto) {
    const oldPath = path.join(UPLOADS_DIR, oldPhoto)
    if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath) // unlinkSync — видаляє файл
  }

  // Записуємо ім'я нового файлу
  db.inventory[index].photo = req.file.filename
  db.inventory[index].updatedAt = new Date().toISOString()

  writeDB(db)
  res.json(db.inventory[index])
})

// ─────────────────────────────────────────────────────────────────────────────
// DELETE /inventory/:id
// Видаляє позицію повністю — і запис з db.json і фото з диску
// ─────────────────────────────────────────────────────────────────────────────
app.delete('/inventory/:id', (req, res) => {
  const db = readDB()
  const index = db.inventory.findIndex(i => i.id === req.params.id)

  if (index === -1) {
    return res.status(404).json({ message: 'Позицію не знайдено' })
  }

  const item = db.inventory[index]

  // Спочатку видаляємо фото з диску
  if (item.photo) {
    const photoPath = path.join(UPLOADS_DIR, item.photo)
    if (fs.existsSync(photoPath)) fs.unlinkSync(photoPath)
  }

  // splice(index, 1) — видаляє 1 елемент з масиву починаючи з index
  db.inventory.splice(index, 1)
  writeDB(db)

  res.json({ message: 'Позицію видалено', id: req.params.id })
})

// ── Запуск сервера ────────────────────────────────────────────────────────────
// listen — запускає сервер і починає слухати вхідні запити на вказаному порту
app.listen(PORT, () => {
  console.log(`✅ Сервер запущено: http://localhost:${PORT}`)
  console.log(`📦 Інвентар: GET http://localhost:${PORT}/inventory`)
})