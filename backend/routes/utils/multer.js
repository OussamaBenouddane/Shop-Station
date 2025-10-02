import multer from "multer";
import path from "path";

const ALLOWED_EXTENSIONS = /\.(jpg|jpeg|png|gif|webp)$/i;

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/"); // saves to backend/uploads/
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, file.fieldname + "-" + uniqueSuffix + ext);
  },
});

const fileFilter = (req, file, cb) => {
  if (ALLOWED_EXTENSIONS.test(path.extname(file.originalname).toLowerCase())) {
    cb(null, true);
  } else {
    cb(
      new Error("Only image files are allowed (.jpg, .jpeg, .png, .gif, .webp)")
    );
  }
};

export const upload = multer({ storage, fileFilter });
