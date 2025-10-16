import { Request, Response } from 'express';
import fs from 'fs';
import path from 'path';

export const uploadSingleFile = (req: Request, res: Response): void => {
  try {
    if (!req.file) {
      res.status(400).json({
        error: 'Файл не был загружен'
      });
      return;
    }

    res.status(200).json({
      message: 'Файл успешно загружен',
      file: {
        filename: req.file.filename,
        originalName: req.file.originalname,
        size: req.file.size,
        mimetype: req.file.mimetype,
        path: req.file.path
      }
    });
  } catch (error) {
    res.status(500).json({
      error: 'Ошибка при загрузке файла',
      details: error instanceof Error ? error.message : 'Неизвестная ошибка'
    });
  }
};

export const uploadMultipleFiles = (req: Request, res: Response): void => {
  try {
    if (!req.files || !Array.isArray(req.files) || req.files.length === 0) {
      res.status(400).json({
        error: 'Файлы не были загружены'
      });
      return;
    }

    const uploadedFiles = req.files.map(file => ({
      filename: file.filename,
      originalName: file.originalname,
      size: file.size,
      mimetype: file.mimetype,
      path: file.path
    }));

    res.status(200).json({
      message: `${req.files.length} файлов успешно загружено`,
      files: uploadedFiles
    });
  } catch (error) {
    res.status(500).json({
      error: 'Ошибка при загрузке файлов',
      details: error instanceof Error ? error.message : 'Неизвестная ошибка'
    });
  }
};

export const uploadFieldsFiles = (req: Request, res: Response): void => {
  try {
    const files = req.files as { [fieldname: string]: Express.Multer.File[] };

    if (!files || Object.keys(files).length === 0) {
      res.status(400).json({
        error: 'Файлы не были загружены'
      });
      return;
    }

    const uploadedFiles: { [fieldname: string]: any[] } = {};

    Object.keys(files).forEach(fieldname => {
      uploadedFiles[fieldname] = files[fieldname].map(file => ({
        filename: file.filename,
        originalName: file.originalname,
        size: file.size,
        mimetype: file.mimetype,
        path: file.path
      }));
    });

    res.status(200).json({
      message: 'Файлы успешно загружены по полям',
      files: uploadedFiles
    });
  } catch (error) {
    res.status(500).json({
      error: 'Ошибка при загрузке файлов',
      details: error instanceof Error ? error.message : 'Неизвестная ошибка'
    });
  }
};

export const getFileList = (req: Request, res: Response): void => {
  try {
    const uploadDir = process.env.UPLOAD_DIR || './uploads';

    if (!fs.existsSync(uploadDir)) {
      res.status(200).json({
        message: 'Папка загрузок пуста',
        files: []
      });
      return;
    }

    const files = fs.readdirSync(uploadDir);
    const fileList = files.map(filename => {
      const filePath = path.join(uploadDir, filename);
      const stats = fs.statSync(filePath);

      return {
        filename: filename,
        size: stats.size,
        created: stats.birthtime,
        modified: stats.mtime,
        isFile: stats.isFile()
      };
    }).filter(file => file.isFile);

    res.status(200).json({
      message: `Найдено ${fileList.length} файлов`,
      files: fileList
    });
  } catch (error) {
    res.status(500).json({
      error: 'Ошибка при получении списка файлов',
      details: error instanceof Error ? error.message : 'Неизвестная ошибка'
    });
  }
};

export const getFile = (req: Request, res: Response): void => {
  try {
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

    const stats = fs.statSync(filePath);

    res.status(200).json({
      message: 'Информация о файле',
      file: {
        filename: filename,
        size: stats.size,
        created: stats.birthtime,
        modified: stats.mtime,
        path: filePath
      }
    });
  } catch (error) {
    res.status(500).json({
      error: 'Ошибка при получении информации о файле',
      details: error instanceof Error ? error.message : 'Неизвестная ошибка'
    });
  }
};

export const downloadFile = (req: Request, res: Response): void => {
  try {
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

    res.download(filePath, filename);
  } catch (error) {
    res.status(500).json({
      error: 'Ошибка при скачивании файла',
      details: error instanceof Error ? error.message : 'Неизвестная ошибка'
    });
  }
};

export const deleteFile = (req: Request, res: Response): void => {
  try {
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

    fs.unlinkSync(filePath);

    res.status(200).json({
      message: 'Файл успешно удален',
      filename: filename
    });
  } catch (error) {
    res.status(500).json({
      error: 'Ошибка при удалении файла',
      details: error instanceof Error ? error.message : 'Неизвестная ошибка'
    });
  }
};
