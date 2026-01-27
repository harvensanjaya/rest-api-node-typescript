import { MongoMemoryServer } from "mongodb-memory-server";
import mongoose from "mongoose";
import supertest from "supertest";
import { v4 as uuidv4 } from "uuid";
import { createUser } from "../services/auth.service";
import { hashing } from "../utils/hashing";
import createServer from "../utils/server";

const app = createServer();

const userAdmin = {
  user_id: uuidv4(),
  email: "gracesevenlie@gmail.com",
  name: "grace sevenlie",
  password: `${hashing("12345")}`,
  role: "admin",
};

const user = {
  user_id: uuidv4(),
  email: "gracesevenlie12@gmail.com",
  name: "grace sevenlie",
  password: `${hashing("12345")}`,
  role: "",
};

const userAdminCreated = {
  email: "gracesevenlie@gmail.com",
  name: "grace sevenlie",
  password: "12345",
  role: "admin",
};

const userCreated = {
  user_id: uuidv4(),
  email: "gracesevenlie12@gmail.com",
  name: "grace sevenlie",
  password: "12345",
  role: "",
};

const userAdminLogin = {
  email: "gracesevenlie@gmail.com",
  password: "12345",
};

const userNotExist = {
  email: "rayii12@gmail.com",
  password: "12345",
};

describe("auth", () => {
  beforeAll(async () => {
    const mongoServer = await MongoMemoryServer.create();
    await mongoose.connect(mongoServer.getUri());
    await createUser(userAdmin);
    await createUser(user);
  });

  afterAll(async () => {
    await mongoose.disconnect();
    await mongoose.connection.close();
  });

  describe("register", () => {
    describe("create user with role admin", () => {
      it("should return 201, success create user admin", async () => {
        await supertest(app).post("/auth/register").send(userAdminCreated);
        expect(201);
      });
    });
    describe("create user with role regular", () => {
      it("should return 201, success create user regular", async () => {
        await supertest(app).post("/auth/register").send(userCreated);
        expect(201);
      });
    });
  });
  describe("login", () => {
    describe("login with exist user", () => {
      it("should return 200, return access token & refresh token", async () => {
        await supertest(app).post("/auth/login").send(userAdminLogin);
        expect(200);
      });
    });
    describe("login with not exist user", () => {
      it("should return 422, login failed", async () => {
        await supertest(app).post("/auth/login").send(userNotExist);
        expect(422);
      });
    });
  });
});
