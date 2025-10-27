const jwt = require("jsonwebtoken");

// This line makes the function available to other files
module.exports = function (req, res, next) {
  // Accept token from either 'x-auth-token' header or standard 'Authorization: Bearer <token>' header
  let token = req.header("x-auth-token");
  if (!token) {
    const authHeader =
      req.header("authorization") || req.header("Authorization");
    if (authHeader && authHeader.startsWith("Bearer ")) {
      token = authHeader.split(" ")[1];
    }
  }

  // Check if no token is found
  if (!token) {
    return res.status(401).json({ msg: "No token, authorization denied" });
  }

  // Verify the token
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded.user; // Attach user payload to the request object
    next(); // Move to the next middleware or route handler
  } catch (err) {
    res.status(401).json({ msg: "Token is not valid" });
  }
};
