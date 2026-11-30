export function validateTransaction({ title, amount, type, category, date }) {
  const errors = {};
  if (!title.trim()) errors.title = "Title is required";
  const cleaned = amount.trim();
  const num = Number(cleaned); // "12abc" and "1,000" become NaN
  if (!cleaned) errors.amount = "Amount is required";
  else if (!Number.isFinite(num) || num <= 0)
    errors.amount = "Enter a valid number greater than 0 (e.g. 1500 or 12.50)";
  if (!type) errors.type = "Select a type";
  if (!category) errors.category = "Select a category";
  if (!date) errors.date = "Select a date";
  return errors;
}
