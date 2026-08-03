const handleCalculate = (req, res) => {
  const { expression } = req.body; // "77+3"

  if (!expression) {
    return res.status(400).json({ error: "Expression is required" });
  }

  try {
    // ⚠️ VULNERABLE: eval() executes raw JavaScript!
    const result = eval(expression);

    return res.status(200).json({
      success: true,
      expression,
      result,
    });
  } catch (err) {
    return res.status(500).json({ error: "Failed to evaluate expression" });
  }
};

module.exports = handleCalculate;
