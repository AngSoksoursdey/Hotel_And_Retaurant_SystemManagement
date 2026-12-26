// Run once:  node script/seedFoods.js
require("dotenv").config();
const mongoose = require("mongoose");
const Food = require("../model/food");

const foods = [
  ["Margherita Pizza", "Main", 12, "🍕", "#fde9d9"],
  ["Cheeseburger", "Main", 11, "🍔", "#fbe7c6"],
  ["Spaghetti Carbonara", "Main", 13, "🍝", "#fdf0c9"],
  ["Grilled Salmon", "Main", 18, "🐟", "#fde0dc"],
  ["Beef Steak", "Main", 22, "🥩", "#f6d5d0"],
  ["Chicken Curry", "Main", 12, "🍛", "#fbe3b8"],
  ["Pad Thai", "Main", 10, "🍜", "#fdebd0"],
  ["Fried Rice", "Main", 8, "🍚", "#f3f0dc"],
  ["Sushi Platter", "Main", 20, "🍣", "#fbe0e0"],
  ["Tacos", "Main", 9, "🌮", "#fdf0c0"],
  ["Caesar Salad", "Starter", 8, "🥗", "#dcefd9"],
  ["Tom Yum Soup", "Starter", 7, "🍲", "#fbdcc6"],
  ["French Fries", "Starter", 4, "🍟", "#fdf3c8"],
  ["Spring Rolls", "Starter", 6, "🥟", "#f8ecd2"],
  ["Chocolate Cake", "Dessert", 6, "🍰", "#ecd9cf"],
  ["Ice Cream", "Dessert", 4, "🍨", "#f6e3ef"],
  ["Fresh Orange Juice", "Drink", 4, "🍊", "#fde5c4"],
  ["Iced Coffee", "Drink", 4, "🧋", "#eadfd2"],
  ["Lemonade", "Drink", 3, "🍋", "#f7f3c4"],
  ["Mineral Water", "Drink", 2, "💧", "#dbeaf3"],
].map(([name, category, price, emoji, color]) => ({ name, category, price, emoji, color }));

(async () => {
  await mongoose.connect(process.env.MONGO_URI || process.env.MONGODB_URI);
  if (await Food.countDocuments()) {
    console.log("Food collection already has data - nothing added.");
  } else {
    await Food.insertMany(foods);
    console.log(`Added ${foods.length} foods.`);
  }
  await mongoose.disconnect();
})();