import { JwtPayload } from "jsonwebtoken";

export interface UserType {
  user_id: string;
  email: string;
  name: string;
  password: string;
  role: string;
}

export interface CreateSessionInput {
  email: string;
  password: string;
}

export interface RefreshSessionInput {
  refreshToken: string;
}

export interface JwtUserPayload extends JwtPayload {
  email: string;
  userId: string;
  role: string;
}
