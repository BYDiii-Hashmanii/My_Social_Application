const config = require('./config');
const mongoose = require('mongoose');

async function connectDB(){

await mongoose.connect(config.MONGO_URI);
console.log("connected to Db")
} 
module.exports = connectDB;

