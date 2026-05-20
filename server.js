const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
const port = process.env.PORT || 3000;
const dataDir = path.join(__dirname, "data");
const reservationsFile = path.join(dataDir, "reservations.json");

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

const cafeData = {
  name: "Velvet Cup Cafe",
  tagline: "Crafted coffee and calm mornings",
  story:
    "Velvet Cup is a fictional neighborhood cafe with warm lighting, slow pours, soft music, and a menu designed for long conversations.",
  stats: [
    { value: "12+", label: "signature drinks" },
    { value: "4.9", label: "guest rating" },
    { value: "7", label: "days open weekly" }
  ],
  hours: [
    { day: "Monday - Thursday", time: "8:00 AM - 10:00 PM" },
    { day: "Friday", time: "8:00 AM - 11:30 PM" },
    { day: "Saturday", time: "9:00 AM - 11:30 PM" },
    { day: "Sunday", time: "9:00 AM - 9:00 PM" }
  ],
  highlights: [
    {
      title: "Sunrise Brew Bar",
      text: "Hand-poured single origin coffee with theatrical slow brewing at the front counter."
    },
    {
      title: "Dessert Tasting Nights",
      text: "Curated pastry boards and specialty drinks designed for date nights and small groups."
    },
    {
      title: "Work-Friendly Corners",
      text: "Quiet seating, charging spots, and natural daylight for focused mornings."
    }
  ],
  menu: [
    {
      name: "Saffron Latte",
      description: "Honeyed milk, espresso, saffron cream",
      price: "$7"
    },
    {
      name: "Smoked Vanilla Cold Brew",
      description: "Cold brew, smoked syrup, vanilla cloud",
      price: "$8"
    },
    {
      name: "Forest Mushroom Toast",
      description: "Sourdough, whipped ricotta, herbs",
      price: "$11"
    },
    {
      name: "Orange Basque Cheesecake",
      description: "Burnt top, citrus glaze, sea salt",
      price: "$9"
    }
  ],
  gallery: [
    {
      title: "Moody Bar",
      image:
        "https://images.unsplash.com/photo-1511920170033-f8396924c348?auto=format&fit=crop&w=900&q=80"
    },
    {
      title: "Window Seating",
      image:
        "https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=900&q=80"
    },
    {
      title: "Dessert Counter",
      image:
        "https://images.unsplash.com/photo-1481833761820-0509d3217039?auto=format&fit=crop&w=900&q=80"
    }
  ],
  testimonials: [
    {
      name: "Maya",
      quote: "The atmosphere feels cinematic. Great coffee, great lighting, and surprisingly calm even at night."
    },
    {
      name: "Rahul",
      quote: "One of those pages that already feels like a real cafe brand. The reservation flow is simple and clear."
    },
    {
      name: "Sara",
      quote: "Loved the warm colors, the live hours section, and the dessert-focused menu cards."
    }
  ]
};

function ensureReservationStore() {
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }

  if (!fs.existsSync(reservationsFile)) {
    fs.writeFileSync(reservationsFile, "[]", "utf8");
  }
}

function readReservations() {
  ensureReservationStore();

  try {
    const raw = fs.readFileSync(reservationsFile, "utf8");
    return JSON.parse(raw);
  } catch (error) {
    return [];
  }
}

function writeReservations(reservations) {
  ensureReservationStore();
  fs.writeFileSync(reservationsFile, JSON.stringify(reservations, null, 2), "utf8");
}

app.get("/api/cafe", (req, res) => {
  res.json(cafeData);
});

app.get("/api/reservations", (req, res) => {
  const reservations = readReservations();

  res.json({
    count: reservations.length,
    reservations: reservations.slice().reverse()
  });
});

app.post("/api/reservations", (req, res) => {
  const reservations = readReservations();
  const { name, email, guests, date, message } = req.body;

  if (!name || !email || !guests || !date) {
    return res.status(400).json({
      error: "Name, email, guests, and date are required."
    });
  }

  const reservation = {
    id: reservations.length + 1,
    name,
    email,
    guests,
    date,
    message: message || "",
    createdAt: new Date().toISOString()
  };

  reservations.push(reservation);
  writeReservations(reservations);

  return res.status(201).json({
    message: "Reservation received.",
    reservation
  });
});

app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.listen(port, () => {
  console.log(`Velvet Cup Cafe server running on http://localhost:${port}`);
});
