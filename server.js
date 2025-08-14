const express = require('express');
const { MongoClient } = require('mongodb');
require('dotenv').config();

const app = express();
const port = process.env.PORT || 3000;
const host = process.env.HOST || '127.0.0.1'; // Use 127.0.0.1 locally, overridden by Cyclic

// MongoDB connection setup
const uri = process.env.MONGODB_URI || 'mongodb+srv://tdfcrishabh12345:35ZK0B2mVrHb4eyc@cluster0.9ypy1hi.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0';
const client = new MongoClient(uri);
let db;

// Middleware to parse JSON bodies
app.use(express.json());

// Connect to MongoDB
async function connectMongo() {
  try {
    await client.connect();
    db = client.db('SirenSystem');
    console.log('Connected to MongoDB Atlas');
    const collections = await db.listCollections().toArray();
    console.log('Collections:', collections.map(c => c.name));
  } catch (error) {
    console.error('MongoDB connection error:', error);
    process.exit(1);
  }
}

app.get('/checkCommand', async (req, res) => {
  console.log('Received GET /checkCommand from:', req.ip);
  try {
    const commandsCollection = db.collection('commands');
    console.log('Querying SirenSystem.commands');
    const latestCommand = await commandsCollection.findOne({}, { sort: { _id: -1 } });
    console.log('Latest command:', latestCommand);
    if (latestCommand) {
      res.json({ signal: latestCommand.signal });
    } else {
      res.json({ signal: "OFF" });
    }
  } catch (error) {
    console.error('Error fetching command:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

app.post('/sendStatus', async (req, res) => {
  console.log('Received POST /sendStatus:', req.body);
  try {
    const statusCollection = db.collection('status');
    const statusData = {
      status: req.body.status,
      timestamp: req.body.timestamp || Date.now()
    };
    await statusCollection.insertOne(statusData);
    res.json({ message: 'Status saved' });
  } catch (error) {
    console.error('Error saving status:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Start the server
async function startServer() {
  await connectMongo();
  app.listen(port, host, () => {
    console.log(`Server running at http://${host}:${port}`);
  });
}

startServer();