const express = require('express');
const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');
const cors = require('cors');

const app = express();
const port = process.env.PORT || 3030;
const mongoUrl = process.env.MONGO_URL || 'mongodb://localhost:27017/';

app.use(cors());
app.use(express.urlencoded({ extended: false }));
app.use(express.json());

function loadJson(filename) {
  const dataPath = path.join(__dirname, 'data', filename);
  const rootPath = path.join(__dirname, filename);
  const target = fs.existsSync(dataPath) ? dataPath : rootPath;
  return JSON.parse(fs.readFileSync(target, 'utf8'));
}

const reviewsData = loadJson('reviews.json');
const dealershipsData = loadJson('dealerships.json');

const Reviews = require('./review');
const Dealerships = require('./dealership');

let useMongo = false;
let memoryDealerships = Array.isArray(dealershipsData.dealerships)
  ? [...dealershipsData.dealerships]
  : [];
let memoryReviews = Array.isArray(reviewsData.reviews)
  ? [...reviewsData.reviews]
  : [];

mongoose
  .connect(mongoUrl, {
    dbName: 'dealershipsDB',
    serverSelectionTimeoutMS: 2000,
  })
  .then(async () => {
    useMongo = true;
    console.log(`Connected to MongoDB at ${mongoUrl}`);
    await Reviews.deleteMany({});
    await Reviews.insertMany(reviewsData.reviews);
    await Dealerships.deleteMany({});
    await Dealerships.insertMany(dealershipsData.dealerships);
    console.log('Seeded dealerships and reviews into MongoDB');
  })
  .catch((err) => {
    useMongo = false;
    console.warn(
      `MongoDB unavailable (${err.message}). Running with in-memory JSON store seeded from data/*.json`
    );
  });

// Express route to home
app.get('/', async (req, res) => {
  res.json({
    message: 'Welcome to the Dealership & Review API',
    storage: useMongo ? 'mongodb' : 'in-memory-json',
  });
});

// Express route to fetch all reviews
app.get('/fetchReviews', async (req, res) => {
  try {
    if (useMongo) {
      const documents = await Reviews.find();
      return res.json(documents);
    }
    return res.json(memoryReviews);
  } catch (error) {
    return res.status(500).json({ error: 'Error fetching documents' });
  }
});

// Express route to fetch reviews by a particular dealer
app.get('/fetchReviews/dealer/:id', async (req, res) => {
  try {
    const dealerId = Number(req.params.id);
    if (useMongo) {
      const documents = await Reviews.find({ dealership: dealerId });
      return res.json(documents);
    }
    return res.json(
      memoryReviews.filter((item) => Number(item.dealership) === dealerId)
    );
  } catch (error) {
    return res.status(500).json({ error: 'Error fetching documents' });
  }
});

// Express route to fetch all dealerships
app.get('/fetchDealers', async (req, res) => {
  try {
    if (useMongo) {
      const documents = await Dealerships.find();
      return res.json(documents);
    }
    return res.json(memoryDealerships);
  } catch (error) {
    return res.status(500).json({ error: 'Error fetching documents' });
  }
});

// Express route to fetch Dealers by a particular state
app.get('/fetchDealers/:state', async (req, res) => {
  try {
    const targetState = req.params.state.toLowerCase();
    if (useMongo) {
      const documents = await Dealerships.find({
        state: new RegExp('^' + req.params.state + '$', 'i'),
      });
      return res.json(documents);
    }
    return res.json(
      memoryDealerships.filter(
        (item) => (item.state || '').toLowerCase() === targetState
      )
    );
  } catch (error) {
    return res.status(500).json({ error: 'Error fetching documents' });
  }
});

// Express route to fetch dealer by a particular id
app.get('/fetchDealer/:id', async (req, res) => {
  try {
    const dealerId = Number(req.params.id);
    if (useMongo) {
      const documents = await Dealerships.find({ id: dealerId });
      return res.json(documents);
    }
    return res.json(
      memoryDealerships.filter((item) => Number(item.id) === dealerId)
    );
  } catch (error) {
    return res.status(500).json({ error: 'Error fetching documents' });
  }
});

// Express route to insert review
app.post('/insert_review', express.raw({ type: '*/*' }), async (req, res) => {
  let data;
  try {
    if (Buffer.isBuffer(req.body)) {
      data = JSON.parse(req.body.toString('utf8'));
    } else if (typeof req.body === 'string') {
      data = JSON.parse(req.body);
    } else {
      data = req.body;
    }
  } catch (error) {
    return res.status(400).json({ error: 'Invalid JSON payload' });
  }

  try {
    if (useMongo) {
      const documents = await Reviews.find().sort({ id: -1 });
      const newId = documents.length > 0 ? documents[0].id + 1 : 1;
      const review = new Reviews({
        id: newId,
        name: data.name,
        dealership: Number(data.dealership),
        review: data.review,
        purchase: Boolean(data.purchase),
        purchase_date: data.purchase_date,
        car_make: data.car_make,
        car_model: data.car_model,
        car_year: Number(data.car_year),
      });
      const savedReview = await review.save();
      return res.json(savedReview);
    }

    const maxId = memoryReviews.reduce(
      (max, item) => (Number(item.id) > max ? Number(item.id) : max),
      0
    );
    const savedReview = {
      id: maxId + 1,
      name: data.name,
      dealership: Number(data.dealership),
      review: data.review,
      purchase: Boolean(data.purchase),
      purchase_date: data.purchase_date,
      car_make: data.car_make,
      car_model: data.car_model,
      car_year: Number(data.car_year),
    };
    memoryReviews.push(savedReview);
    return res.json(savedReview);
  } catch (error) {
    console.log(error);
    return res.status(500).json({ error: 'Error inserting review' });
  }
});

// Start the Express server
app.listen(port, () => {
  console.log(`Server is running on http://localhost:${port}`);
});
