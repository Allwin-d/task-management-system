import { Request, Response, NextFunction } from 'express';
import * as userService from '../services/user.service';
import { sendSuccess } from '../utils/apiResponse';

export async function listUsers(_req: Request, res: Response, next: NextFunction) {
  try {
    const users = await userService.listTeamMembers();
    sendSuccess(res, users);
  } catch (err) {
    next(err);
  }
}

export async function createUser(req: Request, res: Response, next: NextFunction) {
  try {
    const user = await userService.createTeamMember(req.body);
    sendSuccess(res, user, 201, 'Team member created successfully');
  } catch (err) {
    next(err);
  }
}