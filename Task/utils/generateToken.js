const jwt = require("jsonwebtoken");

function generateToken(userId) {
  const { JWT_SECRET } = process.env;
  if (!JWT_SECRET || JWT_SECRET === "replace-with-a-long-random-secret") {
    throw new Error("Set a secure JWT_SECRET in the environment");
  }

  return jwt.sign({ userId: userId.toString() }, JWT_SECRET, { expiresIn: "7d" });
}

module.exports = generateToken;
