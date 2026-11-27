const postModel = require("../models/post.model");
const userModel = require("../models/user.model");
const uploadFile = require("../services/storage.service");
const sessionModel = require("../models/session.model");
const crypto = require('crypto');
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const config = require('../../config/config');

const register = async(req, res)=> {
    const { username, email, password } = req.body;

    // Check if username OR email already exists
    const isAlreadyRegistered = await userModel.findOne({
        $or: [
            { username },
            { email }
        ]
    });

    if (isAlreadyRegistered) {
        return res.status(409).json({
            message: "Username or Email already exists"
        });
    }

    // Hash password
    const hashedPassword = crypto
        .createHash("sha256")
        .update(password)
        .digest("hex");

    // Create user
    const user = await userModel.create({
        username,
        email,
        password: hashedPassword
    });

    const refreshToken = jwt.sign(
        {
            id: user._id
        },
        config.JWT_SECRET,
        {
            expiresIn: "7d"
        }
    );

    const hashedRefToken = crypto.createHash('sha256').update(refreshToken).digest('hex');
    const session = await sessionModel.create({
        user: user._id,
        refreshTokenHash: hashedRefToken,
        ip: req.ip,
        userAgent: req.headers['user-agent']
    })

    // Generate JWT
    const accessToken = jwt.sign(
        {
            id: user._id,
            sessionId: session._id
        },
        config.JWT_SECRET,
        {
            expiresIn: "15m"
        }
    );

    res.cookie('refreshToken', refreshToken, {
        httpOnly: true,
        secure: true,
        sameSite: 'strict',
        maxAge: 7 * 24 * 60 * 60 * 1000
    })

    res.status(201).json({
        message: "User Registered Successfully",
        user: {
            username: user.username,
            email: user.email
        },
        accessToken
    });
}

const createPost = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                message: "Please upload an image"
            });
        }
if(!req.user.id){
    return res.status(401).json({
        message: "Unauthorized"
    });
}

        const result = await uploadFile(req.file.buffer);

        const post = await postModel.create({
            image: result.url,
            caption: req.body.caption,
            user: req.user.id
        });

        return res.status(201).json({
            message: "Post created successfully",
            post
        });

    } catch (error) {
        console.error("Create post error:", error);

        return res.status(500).json({
            message: "Failed to create post"
        });
    }
};

const getAllPosts = async (req, res) => {
    try {
        const posts = await postModel
            .find()
            .populate('user', 'username email')
            .sort({ createdAt: -1 });

        return res.status(200).json({
            message: "Posts retrieved successfully",
            posts
        });

    } catch (error) {
        console.error("Get all posts error:", error);

        return res.status(500).json({
            message: "Failed to retrieve posts"
        });
    }
};

const wellcome = (req, res) => {
  return  res.status(200).json({
        message: "Welcome to the API"
    });
}

const login = async (req, res) => {
    const { email, password } = req.body;
    const hashedPassword = crypto.createHash("sha256").update(password).digest("hex");
    const user = await userModel.findOne({ email, password: hashedPassword });
    if(!user) {
        return res.status(401).json({
            message: "Invalid email or password"
        });
    }

 const refreshToken = jwt.sign(
        {
            id: user._id

        },
        config.JWT_SECRET,
        {
            expiresIn: "7d"
        }
    )

    const hashedRefToken = crypto.createHash('sha256').update(refreshToken).digest('hex');

    const session = await sessionModel.create({
        user: user._id,
        refreshTokenHash:hashedRefToken,
        ip: req.ip,
        userAgent: req.headers['user-agent']
    })

    const accessToken = jwt.sign({
        id: user._id,
        sessionId: session._id,

    },
        config.JWT_SECRET,
        {
            expiresIn: "15m"
        }
    )

    res.cookie('refreshToken', refreshToken, {
        httpOnly: true,
        secure: true,
        sameSite: 'strict',
        maxAge: 7 * 24 * 60 * 60 * 1000
    })
    res.status(200).json({
        message: "Logged In Successfully",

        user: {
            username: user.username,
            email: user.email

        },
        accessToken
    })

}

const refreshToken= async (req, res) =>{
    const refToken = req.cookies.refreshToken;

    if (!refToken) {
        return res.status(401).json({
            message: "Refresh token not found"
        });
    }
    const decoded = jwt.verify(refToken, config.JWT_SECRET);

    const hashedRefToken = crypto.createHash('sha256').update(refToken).digest('hex');

    const session = await sessionModel.findOne({
        refreshTokenHash: hashedRefToken,
        revoked: false
    });

    if (!session) {
        return res.status(401).json({
            message: "Session Not Found"
        })
    }

    const accessToken = jwt.sign(
        {
            id: decoded.id
        },
        config.JWT_SECRET,
        {
            expiresIn: "15m"
        }
    )

    const newRefreshToken = jwt.sign(
        {
            id: decoded.id
        },
        config.JWT_SECRET,
        {
            expiresIn: "7d"
        }
    );

    const refreshTokenHash = crypto.createHash('sha256').update(newRefreshToken).digest('hex');
    session.refreshTokenHash = refreshTokenHash;
    session.save();


    res.cookie('refreshToken', newRefreshToken, {
        httpOnly: true,
        secure: true,
        sameSite: 'strict',
        maxAge: 7 * 24 * 60 * 60 * 1000
    })

    res.status(200).json({
        message: "Access Token Generated Successfully",
        accessToken
    })

}

const getUserPosts = async (req, res) => {
    try {
        // Get logged-in user's ID from authentication middleware
        const userId = req.user.id;

        // Fetch only posts created by this user
        const posts = await postModel
            .find({ user: userId })
            .populate('user', 'username email')
            .sort({ createdAt: -1 });

        return res.status(200).json({
            message: posts.length > 0
                ? "User posts retrieved successfully"
                : "No posts found for this user",
            posts
        });

    } catch (error) {
        console.error("Get user posts error:", error);

        return res.status(500).json({
            message: "Failed to retrieve user posts"
        });
    }
};

const logout = async(req, res)=>{
    const refTok = req.cookies.refreshToken;

    if (!refTok) {
        return res.status(401).json({
            message: "Access Token Not Found"
        })
    }

    const hashedRefToken = crypto.createHash('sha256').update(refTok).digest('hex');

    const session = await sessionModel.findOne({
        refreshTokenHash: hashedRefToken,
        revoked: false
    });

    if (!session) {
        return res.status(401).json(
            {
            message: "Session Not Found"
        }
        )
        
    }

    session.revoked = true;
    res.clearCookie('refreshToken');

    session.save();

    res.status(200).json({
        message: "Logged Out Successfully"
    });

}

module.exports = {
    wellcome,
    createPost,
    getAllPosts,
    register,
    login,
    refreshToken,
    getUserPosts,
    logout
};