require("dotenv").config();
const mongoose = require("mongoose");
const Food = require("../model/food");

const base = (process.argv[2] || "/foods").replace(/\/$/, "");
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

(async () => {
  await mongoose.connect(process.env.MONGO_URI || process.env.MONGODB_URI);
  const foods = await Food.find();
  for (const f of foods) {
    f.image = `${base}/${slug(f.name)}.jpg`;
    await f.save();
    console.log(f.name, "->", f.image);
  }
  await mongoose.disconnect();
})();