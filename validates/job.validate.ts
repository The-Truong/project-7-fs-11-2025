import { NextFunction, Request, Response } from 'express';
import Joi from 'joi';


export const applyPost = (req: Request, res: Response, next: NextFunction) => {
  const schema = Joi.object({
    jobId: Joi.string()
      .required()
      .messages({
        "string.empty" : "Vui lòng nhập id công việc!",
      }),
    fullName: Joi.string()
      .required()
      .min(5)
      .max(50)
      .messages({
        "string.empty" : "Vui lòng nhập họ tên!",
        "string.min" : "Họ tên phải có ít nhất 5 ký tự!",
        "string.max" : "Họ tên không được vượt quá 50 ký tự!",
      }),
    email: Joi.string()
      .required()
      .email()
      .messages({
        "string.empty" : "Vui lòng nhập email!",
        "string.email" : "Email không đúng định dạng!",
      }),
    phone: Joi.string()
      .required()
      .custom((value, helpers) => {
        if(/^(?:(?:\+84|84|0)(?:3[2-9]|5[25689]|7[06789]|8[1-9]|9[0-46-9]))\d{7}$/.test(value) === false) {
          return helpers.error('password.valid');
        }
        return value;
      })
      .messages({
        "string.empty" : "Vui lòng nhập email!",
        "string.valid" : "Số điện thoại chưa đúng định dạng!"
      }),
    fileCV: Joi.string().allow(''),
  })

  const { error } = schema.validate(req.body);

  if(error){
    res.json({
      code: "error",
      message: error.details[0].message
    })
    return;
  }
  next();
}