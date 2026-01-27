import { MongoMemoryServer } from "mongodb-memory-server";
import mongoose from "mongoose";
import supertest from "supertest";
import { v4 as uuidv4 } from "uuid";
import { createUser } from "../services/auth.service";
import { createProductToDB } from "../services/product.service";
import { hashing } from "../utils/hashing";
import createServer from "../utils/server";

const app = createServer();

const productPayload = {
  product_id: uuidv4(),
  name: "Kaos VIP CODE STUDIO",
  price: 100000,
  size: "XL",
};

const productPayloadUpdate = {
  name: "Kaos VIP CODE RUMAH",
  price: 120000,
  size: "2XL",
};

const productPayload2 = {
  product_id: uuidv4(),
  name: "Kaos VIP CODE STUDIO BIG SIZE",
  price: 120000,
  size: "2XL",
};

const userAdminCreated = {
  user_id: uuidv4(),
  email: "gracesevenlie@gmail.com",
  name: "grace sevenlie",
  password: `${hashing("12345")}`,
  role: "admin",
};

const userCreated = {
  user_id: uuidv4(),
  email: "gracesevenlie12@gmail.com",
  name: "grace sevenlie",
  password: `${hashing("12345")}`,
  role: "",
};

const userAdmin = {
  email: "gracesevenlie@gmail.com",
  password: "12345",
};

const userRegular = {
  email: "gracesevenlie12@gmail.com",
  password: "12345",
};

describe("product", () => {
  beforeAll(async () => {
    const mongoServer = await MongoMemoryServer.create();
    await mongoose.connect(mongoServer.getUri());
    await createProductToDB(productPayload);
    await createUser(userAdminCreated);
    await createUser(userCreated);
  });

  afterAll(async () => {
    await mongoose.disconnect();
    await mongoose.connection.close();
  });

  describe("get all product", () => {
    describe("given the product does exist", () => {
      it("should return 200, and all product data", async () => {
        const { statusCode } = await supertest(app).get("/product");

        expect(statusCode);
      });
    });
  });

  describe("get detail product", () => {
    describe("given the product does not exist", () => {
      it("should return 404, and empty data", async () => {
        const productId = "PRODUCT_123";
        await supertest(app).get(`/product/${productId}`).expect(404);
      });
    });

    describe("given the product does exist", () => {
      it("should return 200, and detail product data", async () => {
        const { statusCode, body } = await supertest(app).get(
          `/product/${productPayload.product_id}`,
        );

        expect(statusCode);
        expect(body.data.name).toBe(productPayload.name);
      });
    });
  });

  describe("create product", () => {
    describe("if user is not login", () => {
      it("should return 403, request forbidden", async () => {
        const { statusCode } = await supertest(app)
          .post("/product")
          .send(productPayload2);
        expect(statusCode).toBe(403);
      });
    });
    describe("if user is login", () => {
      it("should return 201, success create product", async () => {
        const { body } = await supertest(app)
          .post("/auth/login")
          .send(userAdmin);
        await supertest(app)
          .post("/product")
          .set("Authorization", `Bearer ${body.data.accessToken}`)
          .send(productPayload2)
          .expect(201);
      });

      it("should return 422, product name is exist in db", async () => {
        const { body } = await supertest(app)
          .post("/auth/login")
          .send(userAdmin);
        await supertest(app)
          .post("/product")
          .set("Authorization", `Bearer ${body.data.accessToken}`)
          .send(productPayload2)
          .expect(422);
      });
    });
    describe("if user login as regular", () => {
      it("should return 403, request forbidden", async () => {
        const { body } = await supertest(app)
          .post("/auth/login")
          .send(userRegular);
        const { statusCode } = await supertest(app)
          .post("/product")
          .set("Authorization", `Bearer ${body.data.accessToken}`)
          .send(productPayload2);
        expect(statusCode).toBe(403);
      });
    });
  });

  describe("update product", () => {
    describe("if user is not login", () => {
      it("should return 403, request forbidden", async () => {
        const { statusCode } = await supertest(app)
          .put(`/product/${productPayload.product_id}`)
          .send(productPayloadUpdate);
        expect(statusCode).toBe(403);
      });
    });
    describe("if user is login", () => {
      it("should return 200, success update product", async () => {
        const { body } = await supertest(app)
          .post("/auth/login")
          .send(userAdmin);
        await supertest(app)
          .put(`/product/${productPayload.product_id}`)
          .set("Authorization", `Bearer ${body.data.accessToken}`)
          .send(productPayloadUpdate)
          .expect(200);

        const updatedData = await supertest(app).get(
          `/product/${productPayload.product_id}`,
        );
        expect(updatedData.body.data.name).toBe(productPayloadUpdate.name);
        expect(updatedData.body.data.price).toBe(productPayloadUpdate.price);
        expect(updatedData.body.data.size).toBe(productPayloadUpdate.size);
      });

      it("should return 404, product name isn't exist in db", async () => {
        const { body } = await supertest(app)
          .post("/auth/login")
          .send(userAdmin);
        await supertest(app)
          .put("/product/product12")
          .set("Authorization", `Bearer ${body.data.accessToken}`)
          .send(productPayloadUpdate)
          .expect(404);
      });
    });
    describe("if user login as regular", () => {
      it("should return 403, request forbidden", async () => {
        const { body } = await supertest(app)
          .post("/auth/login")
          .send(userRegular);
        const { statusCode } = await supertest(app)
          .put(`/product/${productPayload.product_id}`)
          .set("Authorization", `Bearer ${body.data.accessToken}`)
          .send(productPayloadUpdate);
        expect(statusCode).toBe(403);
      });
    });
  });

  describe("delete product", () => {
    describe("if user is not login", () => {
      it("should return 403, request forbidden", async () => {
        const { statusCode } = await supertest(app).delete(
          `/product/${productPayload.product_id}`,
        );
        expect(statusCode).toBe(403);
      });
    });
    describe("if user is login", () => {
      it("should return 200, success delete product", async () => {
        const { body } = await supertest(app)
          .post("/auth/login")
          .send(userAdmin);
        await supertest(app)
          .delete(`/product/${productPayload.product_id}`)
          .set("Authorization", `Bearer ${body.data.accessToken}`)
          .expect(200);
      });

      it("should return 404, product name isn't exist in db", async () => {
        const { body } = await supertest(app)
          .post("/auth/login")
          .send(userAdmin);
        await supertest(app)
          .delete("/product/product12")
          .set("Authorization", `Bearer ${body.data.accessToken}`)
          .expect(404);
      });
    });
    describe("if user login as regular", () => {
      it("should return 403, request forbidden", async () => {
        const { body } = await supertest(app)
          .post("/auth/login")
          .send(userRegular);
        const { statusCode } = await supertest(app)
          .delete(`/product/${productPayload.product_id}`)
          .set("Authorization", `Bearer ${body.data.accessToken}`);
        expect(statusCode).toBe(403);
      });
    });
  });
});
