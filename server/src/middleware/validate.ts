import { NextFunction, Request, Response } from 'express';
import { ZodTypeAny } from 'zod';

type Schema = ZodTypeAny;

export function validate(schema: Schema, source: 'body' | 'query' = 'body') {
  return (req: Request, _res: Response, next: NextFunction) => {
    const parsed = schema.safeParse(source === 'body' ? req.body : req.query);
    if (!parsed.success) {
      next(parsed.error);
      return;
    }
    if (source === 'body') {
      req.body = parsed.data;
    } else {
      req.query = parsed.data as Request['query'];
    }
    next();
  };
}