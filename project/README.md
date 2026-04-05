# AI-ассистент для объявлений Авито

## Запуск

### 1. Ollama (LLM)

Установите [Ollama](https://ollama.com), затем:

```bash
ollama pull llama3
ollama serve
```

Ollama будет доступна на `http://localhost:11434`.

### 2. Backend

```bash
cd server
npm install
npm start
```

Сервер запускается на порту `8080`. Другой порт: `PORT=9000 npm start`.

### 3. Frontend

```bash
cd frontend
npm install
```

Скопируйте `.env.example` в `.env` и при необходимости измените адреса:

```bash
cp .env.example .env
```

```env
VITE_API_URL=http://localhost:8080
VITE_OLLAMA_URL=http://localhost:11434
VITE_OLLAMA_MODEL=llama3
```

Запуск в режиме разработки:

```bash
npm run dev
```

Приложение откроется на `http://localhost:3000`.

Сборка для продакшена:

```bash
npm run build
```

---

## Стек

- **Frontend:** React 18, TypeScript, Vite, React Router v6
- **UI:** Ant Design 5
- **Запросы:** TanStack Query v5, Axios
- **Стейт:** Zustand
- **LLM:** Ollama (llama3) — вызов напрямую с фронтенда
- **Линтер / форматтер:** ESLint 9, Prettier

---

## Принятые решения

**Отсутствие `id` в ответе `GET /items`.**
В предоставленном сервере эндпоинт списка возвращал объявления без поля `id`, из-за чего навигация на страницу объявления была невозможна. Поле `id` добавлено в `.map()` в `server.ts`.

**Категория на форме редактирования — только для чтения.**
API (`PUT /items/:id`) принимает `category` в теле, но в данных каждого объявления категория уже зафиксирована. Смена категории меняет набор обязательных полей и может сломать существующие данные, поэтому поле отключено.

**Ollama вызывается напрямую с фронтенда.**
Это упрощает архитектуру: не нужен дополнительный proxy-сервер. Для продакшн-деплоя следует вынести вызов на бэкенд, чтобы не раскрывать Ollama в публичную сеть.

**Черновик в `localStorage`.**
Ключ: `ad_draft_{id}`. Черновик сохраняется при каждом изменении поля и удаляется после успешного сохранения.

**Модель Ollama — `llama3`.**
Переопределяется через переменную окружения `VITE_OLLAMA_MODEL`.
