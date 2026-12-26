import type { Request, Response, NextFunction} from "express";
export const errorMiddleware=(
    error:unknown,
    req: Request,
    res: Response,
    next: NextFunction
)=>{
    if(res.headersSent){
        return next(error);
    }
    console.error(error);
    if(error instanceof Error && "status" in error && error.status===400 ){
        return res.status(400).json({
            success:false,
            message: "Invalid JSON body"
            }
        );
    }
    return res.status(500).json({
        success:false,
        message: "Internal Server Error"
    });
};