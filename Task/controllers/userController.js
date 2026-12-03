const User = require("../models/User");

async function getCurrentUser(req, res) {
  return res.json({
    user: {
      id: req.user._id,
      name: req.user.name,
      email: req.user.email,
      role: req.user.role,
    },
  });
}

async function getUsers(req, res, next) {
  try {
    const users = await User.find().select("-password");
    return res.json({ users });
  } catch (error) {
    return next(error);
  }
}
module.exports = { getCurrentUser, getUsers };
