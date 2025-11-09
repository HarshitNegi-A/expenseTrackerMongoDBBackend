const Expense = require('../model/ExpenseModel');

exports.addExpense = async (req, res) => {
    try {
        const { amount, description } = req.body;

        await Expense.create({
            amount,
            description,
            user: req.user._id
        });

        res.status(201).json({ message: 'Expense added successfully' });

    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Unable to add expense' });
    }
};



exports.getExpense = async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 5;
        const skip = (page - 1) * limit;

        const totalExpenses = await Expense.countDocuments({ user: req.user._id });

        const expenses = await Expense.find({ user: req.user._id })
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit)
            .lean();

        const lastPage = Math.ceil(totalExpenses / limit);

        return res.status(200).json({
            expenses,
            currentPage: page,
            hasNextPage: page < lastPage,
            hasPreviousPage: page > 1,
            nextPage: page + 1,
            previousPage: page - 1,
            lastPage,
            totalExpenses,
        });

    } catch (err) {
        console.error('Error fetching expenses:', err);
        res.status(500).json({ message: 'Error fetching expenses', error: err.message });
    }
};


exports.deleteExpense = async (req, res) => {
    try {
        const { id } = req.params;

        const deleted = await Expense.findOneAndDelete({
            _id: id,
            user: req.user._id
        });

        if (!deleted) {
            return res.status(404).json({ message: 'Expense not found' });
        }

        res.status(200).json({ message: 'Expense is deleted' });

    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Unable to delete expense' });
    }
};


exports.updateExpense = async (req, res) => {
    try {
        const { amount, description } = req.body;
        const { id } = req.params;

        const expense = await Expense.findOneAndUpdate(
            { _id: id, user: req.user._id }, 
            { amount, description },
            { new: true }
        );

        if (!expense) {
            return res.status(404).json({ message: 'Expense not exists' });
        }

        res.status(200).json({ 
            message: 'Expense updated successfully',
            expense        
        });

    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Unable to update expense' });
    }
};

exports.downloadExpenses = async (req, res) => {
  try {
    const expenses = await Expense.find({ user: req.user._id });

    // Convert JSON → CSV
    let csv = "Amount,Description,Date\n";

    expenses.forEach(exp => {
      csv += `${exp.amount},${exp.description},${exp.createdAt}\n`;
    });

    res.setHeader("Content-Type", "text/csv");
    res.setHeader("Content-Disposition", "attachment; filename=expenses.csv");

    res.status(200).end(csv);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Unable to download expenses" });
  }
};

exports.reportExpenses = async (req, res) => {
  try {
    let page = parseInt(req.query.page) || 1;   
    let limit = parseInt(req.query.limit) || 5;
    let filter = req.query.filter || "day";

    let startDate = new Date();

    if (filter === "day") startDate.setDate(startDate.getDate() - 1);
    if (filter === "week") startDate.setDate(startDate.getDate() - 7);
    if (filter === "month") startDate.setMonth(startDate.getMonth() - 1);

    const total = await Expense.countDocuments({
      user: req.user._id,
      createdAt: { $gte: startDate },
    });

    const expenses = await Expense.find({
      user: req.user._id,
      createdAt: { $gte: startDate },
    })
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit);

    const lastPage = Math.ceil(total / limit);

    res.json({
      expenses,
      total,
      currentPage: page,          
      lastPage,                   
      hasNextPage: page < lastPage,
      hasPreviousPage: page > 1,
      nextPage: page + 1,
      previousPage: page - 1,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Report fetch failed" });
  }
};


exports.reportSummary = async (req, res) => {
  try {
    const { filter = "day" } = req.query;

    let startDate = new Date();
    if (filter === "day") startDate.setDate(startDate.getDate() - 1);
    if (filter === "week") startDate.setDate(startDate.getDate() - 7);
    if (filter === "month") startDate.setMonth(startDate.getMonth() - 1);

    const expenses = await Expense.find({
      user: req.user._id,
      createdAt: { $gte: startDate }
    });

    const total = expenses.reduce((acc, e) => acc + e.amount, 0);

    res.json({ total });
  } catch (err) {
    res.status(500).json({ message: "Error generating summary" });
  }
};
