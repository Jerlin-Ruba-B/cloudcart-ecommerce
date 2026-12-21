const router = require("express").Router();

const {
    registerUser,
    loginUser
} = require("../controllers/authController");

const authMiddleware = require("../middleware/authMiddleware");

const authorizeRoles = require("../middleware/roleMiddleware")

router.post("/register", registerUser);
router.post("/login", loginUser);

router.get('/profile',authMiddleware,(req,res) => {
    res.status(200).json({
        message: "Access granted. Authentication successful!",
        user: req.user
    })
})

router.get('/admin-dashboard',authMiddleware,authorizeRoles("admin"),(req,res) => {
    res.status(200).json({
        message:"Welcome to CloudCart Admin Dashboard!",
        user:req.user
    })
})

module.exports = router;