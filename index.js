import express from 'express';
import cors from 'cors';
import 'dotenv/config'
import { MongoClient, ObjectId } from 'mongodb';


const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());


const client = new MongoClient(`${process.env.MONGODB_URL}`);

export async function connectToMongoDB() {
  try {
    await client.connect();
    console.log("You successfully connected to MongoDB!");
    return client;
  } catch (err) {
    console.dir(err);
  }
};


const connectedClient = await connectToMongoDB()
const database = connectedClient.db('HairCutterDB');
const services = database.collection('services');
const users = database.collection('user');



app.get('/', (req, res) => {
  res.send('Welcome to the Express server!');
});

app.get('/services', async (req, res) => {
  const cursor = services.find({});
  const result = await cursor.toArray();
  res.send(result);
});

app.get('/services_six', async (req, res) => {
  const cursor = services.find({ status: 'Active' }).limit(6);
  const result = await cursor.toArray();
  res.send(result);
});

app.post('/services', async (req, res) => {
  const newService = req.body;
  const result = await services.insertOne(newService);
  res.send(result);
});

app.patch('/services/:id', async (req, res) => {
  try {
    const result = await services.updateOne(
      { _id: new ObjectId(req.params.id) },
      { $set: req.body }
    );
    res.send(result);
  } catch (err) {
    res.status(400).send({ message: 'Invalid service id' });
  }
});

app.delete('/services/:id', async (req, res) => {
  const { id } = req.params;

  if (!ObjectId.isValid(id)) {
    return res.status(400).send({ message: 'Invalid ID' });
  }

  const result = await services.deleteOne({ _id: new ObjectId(id) });
  res.send(result);
});

app.get('/users', async (req, res) => {
  const cursor = users.find({});
  const result = await cursor.toArray();
  res.send(result);
});

app.get('/users/:id', async (req, res) => {
  const result = await users.findOne({ _id: new ObjectId(req.params.id) });
  res.send(result);
});

app.patch('/users/:id', async (req, res) => {
  try {
    const { name, phone, image, role } = req.body;
    const { id } = req.params;

    if (!ObjectId.isValid(id)) {
      return res.status(400).send({ message: 'Invalid user ID' });
    }

    const updateData = {
      ...(name && { name }),
      ...(phone && { phone }),
      ...(image && { image }),
      ...(role === 'admin' && { role: 'admin' }),
    };

    const result = await users.updateOne(
      { _id: new ObjectId(id) },
      { $set: updateData }
    );

    res.send(result);
  } catch (error) {
    res.status(500).send({ message: 'Failed to update user' });
  }
});
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});