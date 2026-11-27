// src/middlewares/auth.middleware.js
const jwt = require('jsonwebtoken');
const config = require('../../config/config'); // Adjust path based on your folder structure

const verifyToken = (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;
        
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({ message: "Unauthorized - No token provided" });
        }

        const token = authHeader.split(' ')[1];
        const decoded = jwt.verify(token, config.JWT_SECRET);

        // Attach the decoded token payload (which contains `id` and `sessionId`) to req.user
        req.user = decoded;
        
        next();
    } catch (error) {
        return res.status(401).json({ message: "Unauthorized - Invalid or expired token" });
    }
};

module.exports = verifyToken;