import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import uploadRoutes from './routes/upload';
import fs from 'fs';
import path from 'path';

const app = express();
const PORT = process.env.PORT || 3000;

const uploadDir = process.env.UPLOAD_DIR || './uploads';

if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: {
    error: 'Слишком много запросов с этого IP, попробуйте позже'
  }
});

app.use(helmet());
app.use(cors());
app.use(limiter);
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

app.use('/api/upload', uploadRoutes);

app.get('/', (req, res) => {
  res.json({
    message: 'Basic File Upload API',
    version: '1.0.0',
    endpoints: {
      'POST /api/upload/single': 'Загрузка одного файла',
      'POST /api/upload/multiple': 'Загрузка нескольких файлов',
      'POST /api/upload/fields': 'Загрузка файлов по полям',
      'GET /api/upload/files': 'Получение списка всех файлов',
      'GET /api/upload/file/:filename': 'Получение информации о файле',
      'GET /api/upload/download/:filename': 'Скачивание файла',
      'DELETE /api/upload/file/:filename': 'Удаление файла'
    }
  });
});

app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction): void => {
  if (err.code === 'LIMIT_FILE_SIZE') {
    res.status(400).json({
      error: 'Файл слишком большой',
      maxSize: process.env.MAX_FILE_SIZE_BYTES || '10485760'
    });
    return;
  }

  if (err.code === 'LIMIT_FILE_COUNT') {
    res.status(400).json({
      error: 'Слишком много файлов',
      maxFiles: 10
    });
    return;
  }

  if (err.code === 'LIMIT_UNEXPECTED_FILE') {
    res.status(400).json({
      error: 'Неожиданное поле файла'
    });
    return;
  }

  res.status(500).json({
    error: 'Внутренняя ошибка сервера',
    details: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

app.use('*', (req, res) => {
  res.status(404).json({
    error: 'Маршрут не найден',
    path: req.originalUrl
  });
});

app.listen(PORT, () => {
  console.log(`Сервер запущен на порту ${PORT}`);
  console.log(`Папка загрузок: ${path.resolve(uploadDir)}`);
  console.log(`Максимальный размер файла: ${process.env.MAX_FILE_SIZE_BYTES || '10485760'} байт`);
  console.log(`Разрешенные типы файлов: ${process.env.ALLOWED_FILE_TYPES || 'jpg,jpeg,png,gif,pdf,doc,docx,txt,mp4,mp3,zip,rar'}`);
});
