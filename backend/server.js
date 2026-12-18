
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import multer from "multer";
import { PDFParse } from "pdf-parse";
// import fs from "fs/promises";
import Groq from "groq-sdk";

dotenv.config();

const groq = new Groq({
    apiKey: process.env.GROQ_API_KEY
});

const app = express();

app.use(cors());
app.use(express.json());

const upload = multer({
    dest: "uploads/"
});

let pdfText = "";


app.post("/upload", upload.single("pdf"), async (req, res) => {
    try {
        const parser = new PDFParse({
            url: req.file.path
        });

        const result = await parser.getText();

        pdfText = result.text;

        console.log(pdfText);

        await parser.destroy();

        res.json({
            message: "PDF text extracted successfully!",
            text: result.text
        });

    } catch (error) {
        console.log(error);
        res.status(500).json({
            message: "PDF extraction failed"
        });
    }
});


app.get("/", (req, res) => {
    res.send("Chat with PDF API is running!");
});


app.post("/chat", async (req, res) => {
    try {
        const { question } = req.body;

        if (!pdfText) {
            return res.status(400).json({
                message: "Please upload a PDF first"
            });
        }

        if (!question) {
            return res.status(400).json({
                message: "Please enter a question"
            });
        }

        const completion = await groq.chat.completions.create({
            messages: [
                {
                    role: "system",
                    content: `Answer questions based only on this PDF content:

                    ${pdfText}`
                },
                {
                    role: "user",
                    content: question
                }
            ],
            model: "openai/gpt-oss-20b"
        });

        const answer = completion.choices[0].message.content;

        res.json({ answer });

    } catch (error) {
        console.log(error);

        res.status(500).json({
            message: "AI response failed"
        });
    }
});


const PORT = 4000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
