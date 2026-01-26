import { Request, Response } from "express";
import { v4 as uuidv4 } from "uuid";
import { logger } from "../utils/logger";

import { createUser, findUserByEmail } from "../services/auth.service";
import type { JwtUserPayload } from "../types/user.type";
import { checkPassword, hashing } from "../utils/hashing";
import { signJWT, verifyJWT } from "../utils/jwt";
import {
  createSessionValidation,
  createUserValidation,
  refreshSessionValidation,
} from "../validations/auth.validation";

export const registerUser = async (req: Request, res: Response) => {
  req.body.user_id = uuidv4();
  const { error, value } = createUserValidation(req.body);

  if (error) {
    logger.error(error.message);
    return res.status(422).send({
      status: false,
      statusCode: 422,
      message: "Validation Error",
      error: error.details.map((d) => d.message),
    });
  }

  try {
    value.password = `${hashing(value.password)}`;

    await createUser(value);
    return res.status(201).json({
      status: true,
      statusCode: 201,
      message: "Success Register User",
    });
  } catch (err) {
    logger.error(err);
    return res.status(500).json({
      status: false,
      statusCode: 500,
      message: "Failed to register user",
    });
  }
};

export const createSession = async (req: Request, res: Response) => {
  const { error, value } = createSessionValidation(req.body);

  if (error) {
    return res.status(422).json({
      status: false,
      statusCode: 422,
      message: "Invalid request body",
      errors: error.details.map((d) => d.message),
    });
  }

  try {
    const user = await findUserByEmail(value.email);

    if (!user) {
      return res.status(401).json({
        status: false,
        statusCode: 401,
        message: "Invalid email or password",
      });
    }

    const isValid = checkPassword(value.password, user.password);

    if (!isValid) {
      return res.status(401).json({
        status: false,
        statusCode: 401,
        message: "Invalid email or password",
      });
    }

    const accessToken = signJWT(
      { userId: user._id.toString(), email: user.email, role: user.role },
      { expiresIn: "5m" },
    );

    const refreshToken = signJWT(
      { userId: user._id.toString(), email: user.email, role: user.role },
      { expiresIn: "1y" },
    );

    return res.status(200).send({
      status: true,
      statusCode: 200,
      message: "Login Success",
      data: { accessToken, refreshToken },
    });
  } catch (err) {
    logger.error(err);
    return res.status(500).json({
      status: false,
      statusCode: 500,
      message: "Login failed",
    });
  }
};

export const refreshSession = async (req: Request, res: Response) => {
  const { error, value } = refreshSessionValidation(req.body);

  if (error) {
    return res.status(422).json({
      status: false,
      statusCode: 422,
      message: "Invalid request body",
      errors: error.details.map((d) => d.message),
    });
  }

  try {
    const { decoded } = verifyJWT(value.refreshToken);

    if (!decoded || typeof decoded === "string") {
      return res.status(401).json({
        status: false,
        message: "Invalid or expired refresh token",
      });
    }

    const payload = decoded as JwtUserPayload;

    const user = await findUserByEmail(payload.email);
    console.log(user);

    if (!user) {
      return res.status(401).json({
        status: false,
        message: "User not found",
      });
    }

    const accessToken = signJWT(
      {
        userId: user._id.toString(),
        email: user.email,
        role: user.role,
      },
      { expiresIn: "1d" },
    );

    return res.status(200).send({
      status: true,
      statusCode: 200,
      message: "Refresh Session Success",
      data: { accessToken },
    });
  } catch (err) {
    logger.error(err);
    return res.status(500).json({
      status: false,
      statusCode: 500,
      message: "Refresh Session failed",
    });
  }
};
