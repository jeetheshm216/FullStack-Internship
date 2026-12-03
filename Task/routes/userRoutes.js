const express = require("express");
const { getCurrentUser, getUsers } = require("../controllers/userController");
const authenticate = require("../middleware/authMiddleware");
const checkRole = require("../middleware/CheckRole");

const router = express.Router();

router.use(authenticate);
router.get("/me", getCurrentUser);
router.get("/", checkRole("admin"), getUsers);

module.exports = router;
