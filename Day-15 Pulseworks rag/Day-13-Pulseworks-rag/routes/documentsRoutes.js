
import express from "express";
import multer from "multer";
import path from "node:path";
import { randomUUID } from "node:crypto";

import pineconeIndex from "../config/pinecone.js";
import gemini from "../config/gemini.js";

const router = express.Router();

// ==========================================
// 1. MULTER CONFIGURATION
// ==========================================

const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
    const extension = path.extname(file.originalname).toLowerCase();

    // Accept only .txt files.
    // We check the extension instead of relying only on MIME type,
    // because Postman may report TXT files as application/octet-stream.
    if (extension === ".txt") {
        cb(null, true);
    } else {
        cb(new Error("Only TXT files are allowed"));
    }
};

const upload = multer({
    storage,
    fileFilter,
    limits: {
        fileSize: 5 * 1024 * 1024 // 5 MB maximum
    }
});

// Handle Multer errors properly
const uploadMiddleware = (req, res, next) => {
    upload.single("document")(req, res, (error) => {
        if (error) {
            return res.status(400).json({
                success: false,
                message: error.message
            });
        }

        next();
    });
};


// ==========================================
// 2. TEXT CHUNKING FUNCTION
// ==========================================

const splitTextIntoChunks = (text, chunkSize = 1000, overlap = 150) => {

    const chunks = [];

    let start = 0;

    while (start < text.length) {

        const end = Math.min(start + chunkSize, text.length);

        const chunk = text.substring(start, end).trim();

        if (chunk.length > 0) {
            chunks.push(chunk);
        }

        if (end === text.length) {
            break;
        }

        start = end - overlap;
    }

    return chunks;
};


// ==========================================
// 3. GEMINI EMBEDDING FUNCTION
// ==========================================

const generateEmbedding = async (text, taskType) => {

    const response = await gemini.models.embedContent({

        model: "gemini-embedding-001",

        contents: text,

        config: {
            taskType,
            outputDimensionality: 1536
        }

    });

    const embedding = response.embeddings?.[0]?.values;

    if (!embedding || embedding.length !== 1536) {
        throw new Error("Gemini failed to generate a 1536-dimensional embedding");
    }

    return embedding;
};


// ==========================================
// 4. DOCUMENT UPLOAD API
// POST /api/documents/upload
// ==========================================

router.post("/upload", uploadMiddleware, async (req, res) => {

    try {

        // Check whether a file was uploaded
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: "Please upload a TXT document using the field name 'document'"
            });
        }

        console.log("Document received:", req.file.originalname);


        // STEP 1: Extract text from TXT file

        const extractedText = req.file.buffer.toString("utf-8").trim();

        if (!extractedText) {
            return res.status(400).json({
                success: false,
                message: "The uploaded document is empty"
            });
        }

        console.log("Text extracted successfully");


        // STEP 2: Split text into chunks

        const chunks = splitTextIntoChunks(extractedText);

        console.log("Total chunks generated:", chunks.length);


        // STEP 3: Generate Gemini embeddings

        const documents = [];

        for (let i = 0; i < chunks.length; i++) {

            console.log(`Generating embedding ${i + 1}/${chunks.length}`);

            const embedding = await generateEmbedding(
                chunks[i],
                "RETRIEVAL_DOCUMENT"
            );

            documents.push({

                _id: randomUUID(),

                // Must match the dense vector field in your Pinecone schema
                embeddings: embedding,

                // Original chunk stored alongside its embedding
                text: chunks[i],

                fileName: req.file.originalname,

                chunkIndex: i

            });
        }


        // STEP 4: Store documents in Pinecone
        // Use Documents API because your index has a document schema.

        const batchSize = 50;

        let totalStored = 0;

        for (let i = 0; i < documents.length; i += batchSize) {

            const batch = documents.slice(i, i + batchSize);

            const result = await pineconeIndex.documents.upsert({
                documents: batch
            });

            totalStored += result.upsertedCount ?? batch.length;

            console.log(`Stored ${totalStored}/${documents.length} chunks`);
        }


        // STEP 5: Send success response

        return res.status(200).json({

            success: true,

            message: "Document uploaded and stored successfully in Pinecone",

            data: {
                fileName: req.file.originalname,
                totalCharacters: extractedText.length,
                totalChunks: chunks.length,
                totalEmbeddings: documents.length,
                storedRecords: totalStored
            }

        });

    } catch (error) {

        console.error("Upload Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to process and upload document",
            error: error.message
        });

    }

});


// ==========================================
// 5. DOCUMENT DELETE API
// DELETE /api/documents/delete
// ==========================================

router.delete("/delete", async (req, res) => {

    const { fileName } = req.body;

    if (typeof fileName !== "string" || !fileName.trim()) {
        return res.status(400).json({
            success: false,
            message: "Please provide the document fileName"
        });
    }

    try {

        const result = await pineconeIndex.documents.delete({
            filter: {
                fileName: {
                    $eq: fileName
                }
            }
        });

        return res.status(200).json({
            success: true,
            message: "Delete request accepted by Pinecone",
            fileName,
            matchedRecords: result.matchedRecords
        });

    } catch (error) {

        console.error("Document Delete Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to delete document from Pinecone",
            error: error.message
        });

    }

});


// ==========================================
// 6. QUESTION & ANSWER API
// POST /api/documents/ask
// ==========================================

router.post("/ask", async (req, res) => {

    try {

        // STEP 1: Get question from request body

        const { question } = req.body;

        if (!question || typeof question !== "string" || !question.trim()) {
            return res.status(400).json({
                success: false,
                message: "Please provide a valid question"
            });
        }

        console.log("User Question:", question);


        // STEP 2: Generate question embedding

        const questionEmbedding = await generateEmbedding(
            question.trim(),
            "RETRIEVAL_QUERY"
        );

        console.log("Question embedding generated");


        // STEP 3: Search Pinecone for top 3 relevant chunks

        const searchResults = await pineconeIndex.documents.search({

            scoreBy: [
                {
                    type: "dense_vector",
                    fields: ["embeddings"],
                    values: questionEmbedding
                }
            ],

            topK: 3,

            includeFields: [
                "text",
                "fileName",
                "chunkIndex"
            ]

        });


        // STEP 4: Extract matching text

        const relevantChunks = searchResults.matches
            .map((match) => match.text)
            .filter((text) => typeof text === "string" && text.trim().length > 0);

        if (relevantChunks.length === 0) {
            return res.status(404).json({
                success: false,
                message: "No relevant document content found. Please upload a document first."
            });
        }

        console.log("Relevant chunks retrieved:", relevantChunks.length);


        // STEP 5: Prepare context for Gemini

        const context = relevantChunks
            .map((chunk, index) => `Context ${index + 1}:\n${chunk}`)
            .join("\n\n");


        // STEP 6: Generate final answer using Gemini

        const prompt = `
You are a helpful AI assistant.

Answer the user's question using ONLY the information provided
in the document context below.

If the answer is not available in the context, clearly say:
"The uploaded document does not contain sufficient information
to answer this question."

Do not invent facts or use unrelated external knowledge.

DOCUMENT CONTEXT:
${context}

USER QUESTION:
${question}

Provide a clear and understandable answer.
`;

        const response = await gemini.models.generateContent({

            model: "gemini-3.5-flash-lite",

            contents: prompt

        });

        const answer = response.text;


        // STEP 7: Return final response

        return res.status(200).json({

            success: true,

            question,

            answer,

            retrievedChunks: relevantChunks.length

        });

    } catch (error) {

        console.error("Question Answer Error:", error);

        return res.status(500).json({

            success: false,

            message: "Failed to generate an answer",

            error: error.message

        });

    }

});


// ==========================================
// 7. EXPORT ROUTER
// ==========================================

export default router;
