const express = require('express')
const cors = require('cors')
const app = express()
const signupRoutes = require('./routes/signupRoutes')
const connectDB = require('./db')
const expenseRoutes=require('./routes/expenseRoutes')
require('./model/UserModel')
require('./model/ExpenseModel')


app.use(express.json())
app.use(cors({
    origin: "http://localhost:5173",
    methods: ["GET", "POST", "PUT", "DELETE"],
}));

app.use('/', signupRoutes)
app.use('/expense', expenseRoutes)


connectDB()
    .then(() => {
        app.listen(3000, () => console.log("Server is running in 3000 port"))
    })
    .catch((err)=>console.log(err))
