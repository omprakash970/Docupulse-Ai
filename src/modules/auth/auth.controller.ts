import type {Request, Response} from "express";

export const  getMe = (req: Request, res: Response) => {
    return res.status(200).json({
        success:true,
        message: "user Authenticated successfully",
        data: req.currentUser
    });
}