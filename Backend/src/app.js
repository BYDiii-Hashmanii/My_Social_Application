const express = require('express');
const authRouter = require('./routes/auth.routes');

const cors = require("cors");
const app = express();

app.use(cors({ origin: "http://localhost:4200" })); // must be BEFORE routes

app.use(express.json());
app.use(express.urlencoded({ extended: true }));


app.use('/api/auth', authRouter);

module.exports = app;