import { Request, Response, NextFunction } from 'express';
import * as taskService from '../services/task.service';
import { sendSuccess } from '../utils/apiResponse';
import { routeParam } from '../utils/params';

export async function listTasks(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await taskService.listTasks(req.user!.id, req.user!.role, req.query as never);
    sendSuccess(res, result);
  } catch (err) {
    next(err);
  }
}

export async function getTask(req: Request, res: Response, next: NextFunction) {
  try {
    const task = await taskService.getTaskById(routeParam(req, 'id'), req.user!.id, req.user!.role);
    sendSuccess(res, task);
  } catch (err) {
    next(err);
  }
}

export async function createTask(req: Request, res: Response, next: NextFunction) {
  try {
    const task = await taskService.createTask(req.body);
    sendSuccess(res, task, 201, 'Task created successfully');
  } catch (err) {
    next(err);
  }
}

export async function updateTask(req: Request, res: Response, next: NextFunction) {
  try {
    const task = await taskService.updateTask(routeParam(req, 'id'), req.body);
    sendSuccess(res, task, 200, 'Task updated successfully');
  } catch (err) {
    next(err);
  }
}

export async function deleteTask(req: Request, res: Response, next: NextFunction) {
  try {
    const id = routeParam(req, 'id');
    await taskService.deleteTask(id);
    sendSuccess(res, { id }, 200, 'Task deleted successfully');
  } catch (err) {
    next(err);
  }
}

export async function updateTaskStatus(req: Request, res: Response, next: NextFunction) {
  try {
    const task = await taskService.updateTaskStatus(
      routeParam(req, 'id'),
      req.body.status,
      req.user!.id,
      req.user!.role
    );
    sendSuccess(res, task, 200, 'Task status updated');
  } catch (err) {
    next(err);
  }
}