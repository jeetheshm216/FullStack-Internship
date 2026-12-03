
import express from "express";
import dotenv from "dotenv";
import cors from "cors";

import aiRoutes from "./routes/aiRoutes.js"
import logger from "./middleware/logger.js";
import aiLimiter from "./middleware/aiLimit.js";


dotenv.config();

const app = express();

app.use(cors({
  origin: "http://localhost:5173",
}));

app.use(express.json());


const middleware = (req,res,next) => {

console.log("URL METHOD ",req.url);
console.log("URL  :",req.originalUrl);
next();

}

app.use(middleware);

app.use(logger)


app.use("/api/ai",aiLimiter,aiRoutes);

const port = process.env.PORT || 3000;

app.listen(port, () => {
  console.log(`Server listening on port ${port}`);
});
