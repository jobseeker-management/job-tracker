import { MongoClient, Db } from "mongodb";

const uri = process.env.MONGODB_URI || "mongodb+srv://diotaufiq:mongodb@cluster0.po5bzeb.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0";

const client: MongoClient = new MongoClient(uri);
let db: Db;

export async function connect() {
  try {
    await client.connect();
    console.log('Connected to MongoDB Atlas');
    db = client.db("portal-job");
    return db;
  } catch (error) {
    console.error('Failed to connect to MongoDB:', error);
    throw error;
  }
}

export async function getDb(){
    if(!db) return await connect();
    return db;
}