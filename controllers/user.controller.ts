import { Request, Response } from "express";
import AccountUser from "../models/account-user.model";
import bcrypt from "bcryptjs";
import jwt from 'jsonwebtoken';
import { AccountRequest } from "../interfaces/request.interface";
import CV from "../models/cv.model";
import Job from "../models/job.model";
import AccountCompany from "../models/account-company.model";
import moment from "moment";

export const registerPost = async (req: Request, res: Response) => {
  try {
    const existAccount = await AccountUser.findOne({
      email: req.body.email,
    });
  
    if(existAccount){
      res.json({
        code: "error",
        message: "Email đã tồn tại trong hệ thống!",
      })
      return;
    }
  
    const salt = bcrypt.genSaltSync(10); // tạo chuỗi ngẫu nhiên 10 ký tự
    req.body.password = bcrypt.hashSync(req.body.password, salt);
  
    const newRecord = new AccountUser(req.body);
    await newRecord.save();
  
    res.json({
      code: "success",
      message: "Đăng ký thành công",
    })
  } catch (error) {
    console.log(error);
    res.json({
      code: "success",
      message: "Đã xuất hiện lỗi",
    });
  }
}

export const loginPost = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;
      
    const existAccount = await AccountUser.findOne({
      email: email,
    })
  
    if(!existAccount){
      res.json({
        code: "error",
        message: "Email không tồn tại trong hệ thống!",
      })
      return;
    }
    
    const isMatchPassword = await bcrypt.compareSync(password, `${existAccount.password}`);  
    if(!isMatchPassword){
      res.json({
        code: "error",
        message: "Sai mật khẩu!",
      })
      return;
    }
  
    const token = jwt.sign(
      {
        id: existAccount.id,
        email: existAccount.email,
        type: "user"
      },
      `${process.env.JWT_SECRET}`,
      {
        expiresIn: '1d',
      }
    );
    
    res.cookie('token', token, {
      maxAge: 24 * 60 * 60 * 1000,
      httpOnly: true, //chỉ cho phép gửi bên server
      secure: process.env.NODE_ENV === "production", //(nếu là https để là true, nếu là http để là false bảo mật)
      sameSite: process.env.NODE_ENV === "production" ? "none" : "lax", //cho phép gửi khác tên miền (nếu là https để là none, nếu là http để là lax)
    });
  
    res.json({
      code: "success",
      message: "Đăng nhập thành công!",
    });

  } catch (error) {
    console.log(error);
    res.json({
      code: "success",
      message: "Đã có lỗi xảy ra!",
    });
  }
}

export const profilePatch = async (req: AccountRequest, res: Response) => {
  try {
    req.body.avatar = req.file ? req.file.path : '';
    
    await AccountUser.updateOne({
      _id: req.account.id,
    }, req.body);

    res.json({
      code: "success",
      message: "Đã cập nhật",
    })
  } catch (error) {
    console.log(error)
    res.json({
      code: "error",
      message: "Dữ liệu không hợp lệ!",
    })
  }
}

export const cvList = async (req: AccountRequest, res: Response) => {
  try {
    const email = req.account.email;
    
    const find = {
      email: email
    }
    // phân trang
    const limitItem = 20;
    let page = 1;
    if(req.query.page && parseInt(`${req.query.page}`) > 0) {
      page = parseInt(`${req.query.page}`);
    }
    const skip = (page - 1) * limitItem;
    const totalRecord = await CV.countDocuments(find);
    const totalPage = Math.ceil(totalRecord / limitItem);
    const pagination = {
      totalPage: totalPage,
      totalRecord: totalRecord
    }
    // hết phân trang
    const cvs = await CV
    .find(find)
    .limit(limitItem)
    .skip(skip)
    .sort({
      createdAt: "desc"
    });
    
    const dataFinal = [];

    for (const item of cvs) {
      const jobInfo = await Job.findOne({
        _id: item.jobId
      })

      const companyInfo = await AccountCompany.findOne({
        _id: jobInfo?.companyId
      })

      dataFinal.push({
        id: item.id,
        jobTitle: jobInfo?.title,
        companyName: companyInfo?.companyName,
        salaryMin: jobInfo?.salaryMin,
        salaryMax: jobInfo?.salaryMax,
        position: jobInfo?.position,
        workingForm: jobInfo?.workingForm,
        status: item.status,
        createdAt: moment(item.createdAt).format("HH:mm:ss - DD/MM/YYYY")
      })
      
    }

    res.json({
      code: "success",
      message: "Lấy dữ liệu thành công",
      cvs: dataFinal,
      pagination: pagination
    })
  } catch (error) {
    console.log(error)
    res.json({
      code: "error",
      message: "Không lấy được dữ liệu!",
    })
  }
}

export const deleteCvDel = async (req: AccountRequest, res: Response) => {
  try {
    const email = req.account.email;
    const cvId = req.params.id;
    
    const cvInfo = await CV.findOne({
      _id: cvId,
      email: email
    })

    if(!cvInfo) {
      res.json({
        code: "error",
        message: "Không tìm thấy CV!",
      });
      return;
    }
    
    await CV.deleteOne({
      _id: cvId
    });

    res.json({
      code: "success",
      message: "Đã xóa"
    })
  } catch (error) {
    console.log(error)
    res.json({
      code: "error",
      message: "Dữ liệu không hợp lệ!",
    })
  }
}

export const cvDetail = async (req: AccountRequest, res: Response) => {
  try {
    const email = req.account.email;
    const cvId = req.params.id;
    
    const cvInfo = await CV.findOne({
      _id: cvId,
      email: email
    })

    if(!cvInfo) {
      res.json({
        code: "error",
        message: "Không tìm thấy CV!",
      });
      return;
    }
    
    const jobDetail = await Job.findOne({
      _id: cvInfo.jobId
    });

    if(!jobDetail){
      res.json({
        code: "error",
        message: "Bạn không có quyền truy cập CV này!",
      });
      return;
    }

    res.json({
      code: "success",
      message: "Thành công",
      jobDetail: jobDetail,
      cvDetail: cvInfo
    });
    return;
    
  } catch (error) {
    console.log(error)
    res.json({
      code: "error",
      message: "Không lấy được dữ liệu!",
    })
  }
}