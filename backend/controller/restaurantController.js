const Food = require("../model/food");
const RestaurantOrder = require("../model/restaurantOrder");

const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

// money helper: avoids 0.1 + 0.2 style errors
const cents = (n) => Math.round(Number(n) * 100);

// adds paid / balance / paymentStatus to an order
function withPayment(order) {
  const o = order.toObject ? order.toObject() : order;
  const paidC = (o.payments || []).reduce((s, p) => s + cents(p.amount), 0);
  const totalC = cents(o.total);
  o.paid = paidC / 100;
  o.balance = Math.max(totalC - paidC, 0) / 100;
  o.paymentStatus = paidC <= 0 ? "unpaid" : paidC >= totalC ? "paid" : "partial";
  return o;
}

// GET /api/restaurant/foods
exports.listFoods = wrap(async (req, res) => {
  const foods = await Food.find({ active: true }).sort({ category: 1, name: 1 });
  res.json(foods);
});

async function nextCardId() {
  const last = await RestaurantOrder.findOne().sort({ cardId: -1 }).select("cardId");
  const n = last ? parseInt(last.cardId.replace(/\D/g, ""), 10) + 1 : 1;
  return "C" + String(n).padStart(4, "0");
}

// POST /api/restaurant/orders  { customerName, items: [{ foodId, qty }] }
exports.createOrder = wrap(async (req, res) => {
  const customerName = String(req.body.customerName || "").trim();
  const wanted = Array.isArray(req.body.items) ? req.body.items : [];
  if (!customerName) return res.status(400).json({ message: "Customer name is required." });
  if (!wanted.length) return res.status(400).json({ message: "Add at least one food." });

  const items = [];
  for (const w of wanted) {
    const qty = Math.floor(Number(w.qty));
    if (!qty || qty < 1) return res.status(400).json({ message: "Quantity must be 1 or more." });
    const food = await Food.findById(w.foodId);
    if (!food || !food.active) return res.status(400).json({ message: "A food item was not found." });
    // price always comes from the database, never from the browser
    items.push({ food: food._id, foodName: food.name, price: food.price, qty, amount: food.price * qty });
  }
  const total = items.reduce((s, i) => s + i.amount, 0);

  let order;
  for (let attempt = 0; attempt < 5; attempt++) {
    try {
      order = await RestaurantOrder.create({
        cardId: await nextCardId(),
        customerName,
        items,
        total,
        createdBy: req.user && (req.user.email || req.user.name),
      });
      break;
    } catch (e) {
      if (e.code !== 11000) throw e; // duplicate cardId -> try again
    }
  }
  if (!order) return res.status(500).json({ message: "Could not create card, try again." });
  res.status(201).json(withPayment(order));
});

// GET /api/restaurant/orders  (latest first, with paid / balance / paymentStatus)
exports.listOrders = wrap(async (req, res) => {
  const orders = await RestaurantOrder.find().sort({ docDate: -1 }).limit(200);
  res.json(orders.map(withPayment));
});

// POST /api/restaurant/orders/:id/payments  { amount, method }
exports.payOrder = wrap(async (req, res) => {
  const order = await RestaurantOrder.findById(req.params.id);
  if (!order) return res.status(404).json({ message: "Card not found." });

  const amount = Number(req.body.amount);
  const method = ["cash", "card", "bank"].includes(req.body.method) ? req.body.method : "cash";
  if (!amount || amount <= 0) return res.status(400).json({ message: "Enter an amount greater than 0." });

  const current = withPayment(order);
  if (cents(amount) > cents(current.balance)) {
    return res.status(400).json({ message: `Amount is more than the balance (${current.balance}).` });
  }

  order.payments.push({
    amount: cents(amount) / 100,
    method,
    recordedBy: req.user && (req.user.email || req.user.name),
  });
  await order.save();
  res.json(withPayment(order));
});