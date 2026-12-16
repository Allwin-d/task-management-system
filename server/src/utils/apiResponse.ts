import { Response } from 'express';

export type ApiSuccess<T> = {
  success: true;
  data: T;
  message?: string;
};

export type ApiError = {
  success: false;
  message: string;
  errors?: { field?: string; message: string }[];
};

export function sendSuccess<T>(res: Response, data: T, statusCode = 200, message?: string) {
  const body: ApiSuccess<T> = { success: true, data };
  if (message) body.message = message;
  return res.status(statusCode).json(body);
}

export function sendError(
  res: Response,
  message: string,
  statusCode = 400,
  errors?: ApiError['errors']
) {
  const body: ApiError = { success: false, message };
  if (errors?.length) body.errors = errors;
  return res.status(statusCode).json(body);
}