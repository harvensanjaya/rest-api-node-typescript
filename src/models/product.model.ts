import mongoose from "mongoose";

const productSchema = new mongoose.Schema(
  {
    product_id: {
      type: String,
      unique: true,
    },
    name: {
      type: String,
      unique: true,
    },
    price: {
      type: Number,
    },
    size: {
      type: String,
    },
  },
  { timestamps: true }, // AUTOMATED ADD CREATEDAT AND UPDATEAT
);

const productModel = mongoose.model("product", productSchema);
export default productModel;
