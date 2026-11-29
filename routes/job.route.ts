import multer from "multer";
import { Router } from "express";
import { storage } from "../helpers/cloudinary.helper";
import * as jobController from '../controllers/job.controller';
import * as jobValidate from '../validates/job.validate';

const router = Router();

const upload = multer({ storage: storage });

router.get('/detail/:id', jobController.detail);

router.post('/apply',
    upload.single("fileCV"),
    jobValidate.applyPost,
    jobController.applyPost);

export default router;