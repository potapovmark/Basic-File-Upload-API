## Установка

```bash
npm install
cp env.example .env
npm run build
npm start
```

## Использование

### Загрузка файла

```bash
curl -X POST -F "file=@test.txt" http://localhost:3000/api/upload/single
```

### Список файлов

```bash
curl http://localhost:3000/api/upload/files
```

### Скачать файл

```bash
curl http://localhost:3000/api/upload/download/filename.txt
```

### Удалить файл

```bash
curl -X DELETE http://localhost:3000/api/upload/file/filename.txt
```

## Endpoints

- `POST /api/upload/single` - загрузка одного файла
- `POST /api/upload/multiple` - загрузка нескольких файлов
- `GET /api/upload/files` - список файлов
- `GET /api/upload/download/:filename` - скачать файл
- `DELETE /api/upload/file/:filename` - удалить файл
