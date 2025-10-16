import { Router } from 'express';
import { singleUpload, multipleUpload, fieldsUpload } from '../config/multer';
import { validateFileSize, validateFileType, validateFileExists, sanitizeFilename } from '../middleware/validation';
import {
  uploadSingleFile,
  uploadMultipleFiles,
  uploadFieldsFiles,
  getFileList,
  getFile,
  downloadFile,
  deleteFile
} from '../controllers/uploadController';

const router = Router();

router.post('/single',
  singleUpload,
  sanitizeFilename,
  validateFileSize,
  validateFileType,
  uploadSingleFile
);

router.post('/multiple',
  multipleUpload,
  sanitizeFilename,
  validateFileSize,
  validateFileType,
  uploadMultipleFiles
);

router.post('/fields',
  fieldsUpload,
  sanitizeFilename,
  validateFileSize,
  validateFileType,
  uploadFieldsFiles
);

router.get('/files', getFileList);

router.get('/file/:filename', validateFileExists, getFile);

router.get('/download/:filename', validateFileExists, downloadFile);

router.delete('/file/:filename', validateFileExists, deleteFile);

export default router;
