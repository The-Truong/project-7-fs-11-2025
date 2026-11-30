import { Router } from "express";
import multer from "multer";
import { storage } from "../helpers/cloudinary.helper";
import { verifyTokenUser } from "../middlewares/auth.middleware";
import * as userController from '../controllers/user.controller';
import * as userValidate from '../validates/user.validate';

const router = Router();

const upload = multer({ storage: storage });

router.post('/register',
    userValidate.registerPost,
    userController.registerPost);

router.post('/login',
    userValidate.loginPost,
    userController.loginPost);

router.patch('/profile',
    verifyTokenUser,
    upload.single("avatar"),
    userValidate.profilePath,
    userController.profilePatch);

router.get('/cv/list',
    verifyTokenUser,
    userController.cvList);

router.delete('/cv/delete/:id',
    verifyTokenUser,
    userController.deleteCvDel);

router.get('/cv/detail/:id',
    verifyTokenUser,
    userController.cvDetail);

export default router;