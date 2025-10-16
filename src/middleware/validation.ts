import { Request, Response, NextFunction } from 'express';
import fs from 'fs';
import path from 'path';

export const validateFileSize = (req: Request, res: Response, next: NextFunction): void => {
  const maxSize = parseInt(process.env.MAX_FILE_SIZE_BYTES || '10485760');

  if (req.file && req.file.size > maxSize) {
    res.status(400).json({
      error: 'Файл слишком большой',
      maxSize: maxSize,
      actualSize: req.file.size
    });
    return;
  }

  if (req.files && Array.isArray(req.files)) {
    for (const file of req.files) {
      if (file.size > maxSize) {
        res.status(400).json({
          error: 'Один из файлов слишком большой',
          maxSize: maxSize,
          actualSize: file.size,
          filename: file.originalname
        });
        return;
      }
    }
  }

  next();
};

export const validateFileType = (req: Request, res: Response, next: NextFunction): void => {
  const allowedTypes = (process.env.ALLOWED_FILE_TYPES || 'jpg,jpeg,png,gif,pdf,doc,docx,txt,mp4,mp3,zip,rar').split(',');

  const checkFileType = (file: Express.Multer.File) => {
    const ext = path.extname(file.originalname).toLowerCase().slice(1);
    return allowedTypes.includes(ext);
  };

  if (req.file && !checkFileType(req.file)) {
    res.status(400).json({
      error: 'Неподдерживаемый тип файла',
      allowedTypes: allowedTypes,
      receivedType: path.extname(req.file.originalname)
    });
    return;
  }

  if (req.files && Array.isArray(req.files)) {
    for (const file of req.files) {
      if (!checkFileType(file)) {
        res.status(400).json({
          error: 'Неподдерживаемый тип файла',
          allowedTypes: allowedTypes,
          receivedType: path.extname(file.originalname),
          filename: file.originalname
        });
        return;
      }
    }
  }

  next();
};

export const validateFileExists = (req: Request, res: Response, next: NextFunction): void => {
  const filename = req.params.filename;
  const uploadDir = process.env.UPLOAD_DIR || './uploads';
  const filePath = path.join(uploadDir, filename);

  if (!fs.existsSync(filePath)) {
    res.status(404).json({
      error: 'Файл не найден',
      filename: filename
    });
    return;
  }

  next();
};

export const sanitizeFilename = (req: Request, res: Response, next: NextFunction) => {
  if (req.file) {
    req.file.originalname = req.file.originalname.replace(/[^a-zA-Z0-9.-]/g, '_');
  }

  if (req.files && Array.isArray(req.files)) {
    req.files.forEach(file => {
      file.originalname = file.originalname.replace(/[^a-zA-Z0-9.-]/g, '_');
    });
  }

  next();
};
