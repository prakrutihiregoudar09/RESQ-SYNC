import multer from 'multer';
import { ZodError } from 'zod';

/**
 * Handles unmatched routes cleanly.
 */
export function notFoundHandler(req, res) {
  res.status(404).json({
    success: false,
    message: `API endpoint not found: ${req.method} ${req.originalUrl}`,
  });
}

/**
 * Centralised Express error handler returning clear, safe JSON errors for MySQL/Sequelize, Zod, and Multer.
 */
export function errorHandler(err, _req, res, _next) {
  if (err instanceof ZodError) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed. Please check the submitted fields.',
      errors: err.issues.map((issue) => ({
        field: issue.path.join('.'),
        message: issue.message,
      })),
    });
  }

  if (err instanceof multer.MulterError) {
    const message =
      err.code === 'LIMIT_FILE_SIZE'
        ? 'Uploaded image exceeds the 5 MB file size limit.'
        : err.code === 'LIMIT_FILE_COUNT'
          ? 'You can upload at most 5 photos per incident.'
          : err.message;
    return res.status(400).json({
      success: false,
      message,
    });
  }

  if (err?.name === 'SequelizeUniqueConstraintError') {
    const duplicateField = err.errors?.[0]?.path || 'field';
    return res.status(409).json({
      success: false,
      message: `An account or record with this ${duplicateField} already exists.`,
    });
  }

  if (err?.name === 'SequelizeValidationError') {
    const errors = (err.errors || []).map((item) => ({
      field: item.path,
      message: item.message,
    }));
    return res.status(400).json({
      success: false,
      message: 'Database validation failed.',
      errors,
    });
  }

  if (err?.name === 'SequelizeForeignKeyConstraintError') {
    return res.status(400).json({
      success: false,
      message: 'Referenced record does not exist.',
    });
  }

  const statusCode = err.statusCode || 500;
  const message =
    statusCode === 500 && process.env.NODE_ENV === 'production'
      ? 'Internal server error.'
      : err.message || 'Internal server error.';

  res.status(statusCode).json({
    success: false,
    message,
    ...(err.details ? { details: err.details } : {}),
  });
}
