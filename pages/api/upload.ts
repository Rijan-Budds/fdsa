import type { NextApiRequest, NextApiResponse } from "next";
import multer from "multer";
import fs from "fs";
import path from "path";

// Disable Next.js's built-in body parser so Multer can handle the stream
export const config = {
  api: {
    bodyParser: false,
  },
};

const uploadDir = path.join(process.cwd(), "public", "uploads");

// Ensure the uploads directory exists
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: function (_req, _file, cb) {
    cb(null, uploadDir);
  },
  filename: function (_req, file, cb) {
    const ext = path.extname(file.originalname).toLowerCase();
    const baseName = path
      .basename(file.originalname, ext)
      .replace(/\s+/g, "-")
      .replace(/[^a-zA-Z0-9-_]/g, "");

    cb(null, `${baseName || "image"}-${Date.now()}${ext}`);
  },
});

const fileFilter: multer.Options["fileFilter"] = (_req, file, cb) => {
  // Allow common image MIME types; you can tighten this if needed
  if (file.mimetype && file.mimetype.startsWith("image/")) {
    cb(null, true);
  } else {
    cb(new Error("Only image files are allowed"));
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    // Increase limit to 5 MB to avoid unexpected "file too large" errors
    fileSize: 5 * 1024 * 1024,
  },
});

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed" });
  }

  return new Promise<void>((resolve) => {
    upload.single("file")(req as any, res as any, (err: any) => {
      if (err instanceof multer.MulterError) {
        res.status(400).json({ error: err.message });
        return resolve();
      }

      if (err) {
        res.status(400).json({ error: err.message || "Upload failed" });
        return resolve();
      }

      const file = (req as any).file as any;

      if (!file) {
        res.status(400).json({ error: "No file uploaded" });
        return resolve();
      }

      // This URL can be used directly in <img src={...}> tags
      const url = `/uploads/${file.filename}`;
      res.status(200).json({ url });
      return resolve();
    });
  });
}
