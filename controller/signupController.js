const User=require('../model/UserModel')
require('dotenv').config()
const jwt=require('jsonwebtoken')
const bcrypt=require('bcrypt')
const { UUIDV4 } = require('sequelize')
const nodemailer = require('nodemailer');

exports.signup=async(req,res)=>{
    try{
        const {name,email,password}=req.body
        const existingUser=await User.findOne({email})
        if(existingUser){
            return res.status(400).json({message:"User alrady exists"})
        }
        const hashedPassword=await bcrypt.hash(password,10)
        const user=await User.create({
            name,
            email,
            password:hashedPassword
        })
        const token=jwt.sign({id:user.id,name:user.name},process.env.JWT_SECRET_KEY)
        res.status(201).json({message:"User successfully created",token})

    }
    catch(err){
        console.error(err)
        res.status(500).json({message:"Unable to create user"})
    }
}

exports.login=async(req,res)=>{
    try{
        const {email,password}=req.body;
        const existingUser=await User.findOne({email})
        if(!existingUser){
            return res.status(400).json({message:'User does not exists'})
        }
        const isMatch=await bcrypt.compare(password,existingUser.password)
        if(!isMatch){
            return res.status(401).json({message:'Email or password is wrong'})
        }
        const token=jwt.sign({id:existingUser.id,name:existingUser.name},process.env.JWT_SECRET_KEY)
        res.status(200).json({message:"User logged in successfully",token,name:existingUser.name})
    }
    catch(err){
        res.status(500).json({message:"Unable to login"})
    }
}

