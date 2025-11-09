const jwt=require('jsonwebtoken')
const User = require('../model/UserModel')
require('dotenv').config()

exports.verifyToken=async(req,res,next)=>{
    const authHeader=req.headers['authorization']
    if(!authHeader){
        return res.status(401).json({message:'No token provided'})
    }
    const token=authHeader.split(' ')[1]
    if(!token){
        return res.status(401).json({message:'Invalid token format'})
    }
    try{
        const decoded=jwt.verify(token,process.env.JWT_SECRET_KEY)
        const user = await User.findById(decoded.id).select("_id name email");
        req.user=user
        next()
    }
    catch(err){
        res.status(403).json({message:'Invalid or expired token'})
    }
}
