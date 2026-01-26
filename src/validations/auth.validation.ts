import Joi from "joi";
import {
  CreateSessionInput,
  RefreshSessionInput,
  UserType,
} from "../types/user.type";

export const createUserValidation = (payload: UserType) => {
  const schema = Joi.object({
    user_id: Joi.string().required(),
    name: Joi.string().required(),
    email: Joi.string().required(),
    password: Joi.string().required(),
    role: Joi.string().allow("", "regular"),
  });

  return schema.validate(payload);
};

export const createSessionValidation = (payload: unknown) => {
  const schema = Joi.object<CreateSessionInput>({
    email: Joi.string().required(),
    password: Joi.string().required(),
  });

  return schema.validate(payload);
};

export const refreshSessionValidation = (payload: unknown) => {
  const schema = Joi.object<RefreshSessionInput>({
    refreshToken: Joi.string().required(),
  });

  return schema.validate(payload);
};
