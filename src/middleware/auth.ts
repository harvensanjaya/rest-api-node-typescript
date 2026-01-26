import { NextFunction, Request, Response } from "express";

export const requireUser = (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const user = res.locals.user;

  if (!user) {
    res.sendStatus(403);
  }
  return next();
};

export const requireAdmin = (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const user = res.locals.user;
  console.log(user);
  if (!user || user.role !== "admin") {
    return res.sendStatus(403);
  }

  return next();
};
