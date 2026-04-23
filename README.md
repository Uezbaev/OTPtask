# Dolhyn Auth API

Полная система аутентификации с JWT, двухфакторной аутентификацией и OTP.

## 🚀 Запуск

1. **Установите MongoDB** (если не установлена)
2. **Запустите MongoDB** на порту 27017
3. **Установите зависимости:**
   ```bash
   cd server
   npm install
   ```
4. **Запустите сервер:**
   ```bash
   npm start
   ```

## 🛠 Инструменты для тестирования

### 1. MongoDB Compass
- Скачайте: https://www.mongodb.com/try/download/compass
- Подключитесь к: `mongodb://localhost:27017`
- Просмотрите базу `dolhyn`
- Коллекции: `users`, `tokens`

### 2. Postman
- Импортируйте коллекцию: `Dolhyn_Auth_API.postman_collection.json`
- Или создайте запросы вручную к `http://localhost:5000/api/auth`

### 3. Тестовый скрипт
```bash
node ../test-auth.js
```

## 📋 API Эндпоинты

### Аутентификация
- `POST /api/auth/register` - Регистрация пользователя
- `POST /api/auth/login` - Вход (с 2FA)
- `POST /api/auth/login-2fa` - Верификация 2FA
- `POST /api/auth/logout` - Выход
- `GET /api/auth/refresh` - Обновление токена

### OTP (Одноразовый код)
- `POST /api/auth/send-otp` - Отправка OTP на email
- `POST /api/auth/verify-otp` - Верификация OTP

### Пользователи
- `GET /api/auth/users` - Список пользователей (требует авторизации)

## 🔐 Функциональность

### JWT Токены
- **Access Token**: 15 минут, для авторизации запросов
- **Refresh Token**: 30 дней, для обновления access token
- Хранятся в httpOnly cookies

### Двухфакторная аутентификация (2FA)
- После логина отправляется 6-значный код на email
- Действителен 5 минут
- Обязательна для всех пользователей

### Одноразовый код (OTP)
- Для верификации email
- 6-значный код, действителен 10 минут
- После верификации устанавливается `isEmailVerified: true`

### Безопасность
- Пароли хэшируются с bcrypt (12 раундов)
- Валидация email и паролей
- Защита от SQL-инъекций через Mongoose
- CORS включен для кросс-доменных запросов

## 📊 Просмотр данных в MongoDB

### Через MongoDB Compass:
1. Подключитесь к `mongodb://localhost:27017`
2. Выберите базу `dolhyn`
3. Просмотрите коллекции:
   - `users` - пользователи
   - `tokens` - refresh токены

### Через MongoDB Shell:
```bash
mongosh
use dolhyn
db.users.find()
db.tokens.find()
```

## 🧪 Тестирование

### Ручное тестирование:
1. Откройте `client/index.html` в браузере
2. Или используйте Postman с коллекцией выше

### Автоматическое тестирование:
```bash
node ../test-auth.js
```

### Пример сценария:
1. Регистрация → Получение токенов
2. Логин → Получение 2FA кода (проверьте консоль сервера)
3. Верификация 2FA → Получение токенов
4. Запрос пользователей → Список пользователей
5. Отправка OTP → Код в консоли
6. Верификация OTP → Email подтвержден

## ⚙️ Конфигурация

Настройки в `server/.env`:
- `PORT=5000` - Порт сервера
- `MONGO_URI=mongodb://localhost:27017/dolhyn` - URL MongoDB
- `JWT_ACCESS_SECRET` - Секрет для access токенов
- `JWT_REFRESH_SECRET` - Секрет для refresh токенов
- `BCRYPT_SALT_ROUNDS=12` - Раунды хэширования паролей

## 📝 Логи

- 2FA и OTP коды выводятся в консоль сервера
- Ошибки подключения к MongoDB логируются
- Все API запросы логируются через Express# OTPtask
