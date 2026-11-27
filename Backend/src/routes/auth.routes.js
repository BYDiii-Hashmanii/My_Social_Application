// const Router  = require("express");
// const authRouter = Router();


// const multer = require("multer");
// const upload = multer ({storage: multer.memoryStorage()});

// const  authController =  require("../controllers/auth.controller");

// authRouter.get("/welcome", authController.wellcome);
// authRouter.post("/create-post",upload.single('image'), authController.createPost);
// authRouter.get("/get-all-posts", authController.getAllPosts);
// authRouter.post("/register", authController.register);
// authRouter.post("/login", authController.login);
// authRouter.post("/refresh-token", authController.refreshToken);
// authRouter.get("/get-user-posts", authController.getUserPosts);
// authRouter.post("/logout", authController.logout);

// module.exports = authRouter;


const Router = require("express");
const authRouter = Router();

const multer = require("multer");
const upload = multer({ storage: multer.memoryStorage() });

const authController = require("../controllers/auth.controller");
const verifyToken = require("../middlewares/auth.middleware"); // Import your middleware

// Public routes
authRouter.get("/welcome", authController.wellcome);
authRouter.post("/register", authController.register);
authRouter.post("/login", authController.login);
authRouter.post("/refresh-token", authController.refreshToken);
authRouter.get("/get-all-posts", authController.getAllPosts);

// Protected routes (Add verifyToken middleware here)
authRouter.post("/create-post", verifyToken, upload.single('image'), authController.createPost);
authRouter.get("/get-user-posts", verifyToken, authController.getUserPosts);
authRouter.post("/logout", verifyToken, authController.logout); // Optional: protect logout too if needed

module.exports = authRouter;