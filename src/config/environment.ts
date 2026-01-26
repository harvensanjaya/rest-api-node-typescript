import "dotenv/config";

const CONFIG = {
  db: process.env.DB,
  jwt_public: process.env.JWT_PUBLIC_KEY as string,
  jwt_private: process.env.JWT_PRIVATE_KEY as string,
};

export default CONFIG;
