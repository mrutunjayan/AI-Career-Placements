
import jwt from "jsonwebtoken";
import User from "../models/User.js";

const authenticate = async (req, res, next, allowAnonymous = false) => {
  try {
    let token;

    // Get token from cookie or Authorization header
    if (req.cookies?.token) {
      token = req.cookies.token;
    } else if (
      req.headers.authorization?.startsWith("Bearer ")
    ) {
      token = req.headers.authorization.split(" ")[1];
    }

    if (!token) {
      if (allowAnonymous) {
        req.user = null;
        return next();
      }

      return res.status(401).json({
        success: false,
        message: "Not authorized. Please login first."
      });
    }

    // Verify JWT
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET
    );

    // Find user
    const user = await User.findById(decoded.id)
      .select("-password");

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "User not found. Please login again."
      });
    }

    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        message: "Your account is inactive."
      });
    }

    // Attach user information to request
    req.user = {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      role: user.role
    };

    next();

  } catch (error) {
    if (
      error.name === "JsonWebTokenError" ||
      error.name === "TokenExpiredError"
    ) {
      return res.status(401).json({
        success: false,
        message: "Invalid or expired token. Please login again."
      });
    }

    next(error);
  }
};

export const protect = (req, res, next) =>
  authenticate(req, res, next);

export const optionalProtect = (req, res, next) =>
  authenticate(req, res, next, true);
