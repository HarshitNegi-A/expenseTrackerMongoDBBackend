const mongoose=require('mongoose')
require('dotenv').config()

const connectDB=async()=>{
    try{
        await mongoose.connect(process.env.DB_CONNECTION_STRING)
        console.log("MongoDB is connected")
    }
    catch(err){
        console.error(err)
    }
}

module.exports=connectDB