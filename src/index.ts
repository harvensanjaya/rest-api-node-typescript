import { logger } from "./utils/logger";

// connect DB
import "./utils/connectDB";

import createServer from "./utils/server";

const app = createServer();
const port: number = 3000;

app.listen(port, () => {
  logger.info(`Example app listening on port ${port}`);
});
