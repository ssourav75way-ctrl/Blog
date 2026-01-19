import e from "express"

export interface AuthRequest  extends Request {
    user?:{
        userId:String,
        roles:String[]
    }
}


