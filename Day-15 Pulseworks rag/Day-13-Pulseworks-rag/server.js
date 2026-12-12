
import "dotenv/config";
import express from "express";

import documentRoutes from "./routes/documentsRoutes.js";

const app = express();

app.use(express.json());

app.use("/api/documents", documentRoutes);

app.get("/", (req, res) => {
    res.json({
        success: true,
        message: "PulseWorks RAG Server is running"
    });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`PulseWorks RAG Server running on port ${PORT}`);
});
