import { Request, Response } from "express";
import { v4 as uuidv4 } from "uuid";

import {
  createProductToDB,
  deleteProductById,
  getProductById,
  getProductFromDB,
  updateProductById,
} from "../services/product.service";
import { logger } from "../utils/logger";
import {
  createProductValidation,
  updateProductValidation,
} from "../validations/product.validation";

export const createProduct = async (req: Request, res: Response) => {
  req.body.product_id = uuidv4();
  const { error, value } = createProductValidation(req.body);

  if (error) {
    logger.error(error.message);
    return res.status(422).send({
      status: false,
      statusCode: 422,
      message: error.message,
    });
  }

  try {
    await createProductToDB(value);
    logger.info("Success add new product data");
    return res.status(201).send({
      status: true,
      statusCode: 201,
      message: "Add Product Success",
    });
  } catch (error) {
    logger.error(error);
    return res.status(422).send({
      status: false,
      statusCode: 422,
      message: error,
    });
  }
};

export const getProduct = async (req: Request, res: Response) => {
  const {
    params: { id },
  } = req;

  if (id) {
    const product = await getProductById(id);
    if (product) {
      logger.info("Success get product data");
      return res
        .status(200)
        .send({ status: true, statusCode: 200, data: product });
    } else {
      return res.status(404).send({
        status: true,
        statusCode: 404,
        message: "Data not found",
        data: {},
      });
    }
  } else {
    const products: any = await getProductFromDB();
    logger.info("Success get product data");
    return res
      .status(200)
      .send({ status: true, statusCode: 200, data: products });
  }
};

export const updateProduct = async (req: Request, res: Response) => {
  const {
    params: { id },
  } = req;

  if (!id) {
    return res.status(400).json({ message: "Product ID is required" });
  }

  const { error, value } = updateProductValidation(req.body);

  if (error) {
    logger.error(error.message);
    return res.status(422).send({
      status: false,
      statusCode: 422,
      message: error.message,
    });
  }

  try {
    const result = await updateProductById(id, value);

    if (result) {
      logger.info("Success update product");
      return res.status(200).send({
        status: true,
        statusCode: 200,
        message: "Update Product Success",
      });
    } else {
      logger.info("Data Not Found");
      return res.status(404).send({
        status: true,
        statusCode: 404,
        message: "Data Not Found",
      });
    }
  } catch (error) {
    logger.error(error);
    return res.status(422).send({
      status: false,
      statusCode: 422,
      message: error,
    });
  }
};

export const deleteProduct = async (req: Request, res: Response) => {
  const {
    params: { id },
  } = req;

  if (!id) {
    return res.status(400).json({ message: "Product ID is required" });
  }

  try {
    const result = await deleteProductById(id);
    if (result) {
      logger.info("Delete update product");
      return res.status(200).send({
        status: true,
        statusCode: 200,
        message: "Delete Product Success",
      });
    } else {
      logger.info("Data Not Found");
      return res.status(404).send({
        status: true,
        statusCode: 404,
        message: "Data Not Found",
      });
    }
  } catch (error) {
    logger.error(error);
    return res.status(422).send({
      status: false,
      statusCode: 422,
      message: error,
    });
  }
};
