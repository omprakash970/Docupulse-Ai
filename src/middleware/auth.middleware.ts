import type {Request, Response, NextFunction} from "express";
import {syncUser} from '../modules/auth/auth.service.js';
import {getAuth} from "@clerk/express";
export const authMiddleware= async (req:Request, res:Response, next:NextFunction) => {
    try{
        const auth = getAuth(req);
        if(!auth.userId){
            return res.status(401).json({
                success:false,
                message:"Unauthorized"
            });
        }
        const user = await syncUser(auth.userId);
        req.currentUser= user;
        next();
    }catch(err){
        console.error(err);
        return res.status(500).json({
            success:false,
            message:"Internal Server Error"
        });
    }
}