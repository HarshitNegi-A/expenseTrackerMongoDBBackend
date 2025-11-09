const express=require('express')
const router=express.Router()
const expenseController=require('../controller/expenseController')
const auth=require('../middleware/auth')

router.post('/',auth.verifyToken,expenseController.addExpense)
router.get('/',auth.verifyToken,expenseController.getExpense)
router.delete('/:id',auth.verifyToken,expenseController.deleteExpense)
router.put('/:id',auth.verifyToken,expenseController.updateExpense)
router.get("/download", auth.verifyToken, expenseController.downloadExpenses);
router.get("/report", auth.verifyToken, expenseController.reportExpenses);
router.get("/report/summary", auth.verifyToken, expenseController.reportSummary);



module.exports=router