import multer from "multer";
import path from "node:path";
import type { RequestHandler } from "express";

const allowedExtensions = [".pdf", ".txt", ".md"];

export const upload = multer({
    storage: multer.memoryStorage(),

    limits: {
        fileSize: 10 * 1024 * 1024,
        files: 1,
        fields: 5
    },

    fileFilter: (req, file, callback) => {
        const extension = path
            .extname(file.originalname)
            .toLowerCase();

        if (!allowedExtensions.includes(extension)) {
            return callback(
                new Error("Unsupported file type")
            );
        }

        callback(null, true);
    }
});

export const uploadDocument: RequestHandler = (
    req,
    res,
    next
) => {
    upload.single("file")(req, res, (error) => {
        if (error) {
            const tooLarge =
                error instanceof multer.MulterError &&
                error.code === "LIMIT_FILE_SIZE";

            return res.status(tooLarge ? 413 : 400).json({
                success: false,
                message: tooLarge
                    ? "Maximum file size is 10 MB"
                    : "Invalid upload. Use PDF, TXT or MD"
            });
        }

        next();
    });
};