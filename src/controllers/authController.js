const jwt = require("jsonwebtoken");
const User = require("../models/User");
const { verifyFirebaseIdToken } = require("../config/firebaseAdmin");

const normalizeEmail = (email) => email.trim().toLowerCase();
const mapUserResponse = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  isAdmin: user.isAdmin,
  avatar: user.avatar || "",
  authProvider: user.authProvider,
  token: generateToken(user._id)
});

const generateToken = (userId) => {
  const jwtSecret = process.env.JWT_SECRET;

  if (!jwtSecret) {
    throw new Error("JWT_SECRET is not defined in environment variables");
  }

  return jwt.sign({ id: userId }, jwtSecret, {
    expiresIn: "30d"
  });
};

const signupUser = async (req, res, next) => {
  try {
    const { name, email, password, isAdmin } = req.body;

    if (!name || !email || !password) {
      res.status(400);
      throw new Error("Name, email, and password are required");
    }

    const normalizedEmail = normalizeEmail(email);

    const existingUser = await User.findOne({ email: normalizedEmail });

    if (existingUser) {
      res.status(409);
      throw new Error("User already exists with this email");
    }

    const user = await User.create({
      name,
      email: normalizedEmail,
      password,
      isAdmin: Boolean(isAdmin)
    });

    res.status(201).json({
      success: true,
      message: "User registered successfully",
      data: mapUserResponse(user)
    });
  } catch (error) {
    next(error);
  }
};

const loginUser = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      res.status(400);
      throw new Error("Email and password are required");
    }

    const normalizedEmail = normalizeEmail(email);

    const user = await User.findOne({ email: normalizedEmail });

    if (!user || !(await user.matchPassword(password))) {
      res.status(401);
      throw new Error("Invalid email or password");
    }

    res.status(200).json({
      success: true,
      message: "Login successful",
      data: mapUserResponse(user)
    });
  } catch (error) {
    next(error);
  }
};

const loginWithGoogle = async (req, res, next) => {
  try {
    const { idToken } = req.body;

    if (!idToken) {
      res.status(400);
      throw new Error("Firebase ID token is required");
    }

    let firebaseProfile;

    try {
      firebaseProfile = await verifyFirebaseIdToken(idToken);
    } catch (error) {
      res.status(401);
      throw new Error("Invalid Firebase ID token");
    }

    if (!firebaseProfile.email) {
      res.status(400);
      throw new Error("Firebase account email is required");
    }

    if (!firebaseProfile.email_verified) {
      res.status(401);
      throw new Error("Google account email is not verified");
    }

    const normalizedEmail = normalizeEmail(firebaseProfile.email);

    let user = await User.findOne({
      $or: [
        { email: normalizedEmail },
        { firebaseUid: firebaseProfile.uid },
        { googleId: firebaseProfile.uid }
      ]
    });

    if (!user) {
      user = await User.create({
        name: firebaseProfile.name || normalizedEmail.split("@")[0],
        email: normalizedEmail,
        firebaseUid: firebaseProfile.uid,
        googleId: firebaseProfile.uid,
        avatar: firebaseProfile.picture || "",
        authProvider: "google"
      });
    } else {
      user.firebaseUid = user.firebaseUid || firebaseProfile.uid;
      user.googleId = user.googleId || firebaseProfile.uid;
      user.avatar = firebaseProfile.picture || user.avatar;
      user.name = user.name || firebaseProfile.name || normalizedEmail.split("@")[0];
      if (!user.authProvider) {
        user.authProvider = user.password ? "local" : "google";
      }
      await user.save();
    }

    res.status(200).json({
      success: true,
      message: "Google login successful",
      data: mapUserResponse(user)
    });
  } catch (error) {
    next(error);
  }
};

const getUserProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).select("-password");

    if (!user) {
      res.status(404);
      throw new Error("User not found");
    }

    res.status(200).json({
      success: true,
      data: user
    });
  } catch (error) {
    next(error);
  }
};

const getAllUsers = async (req, res, next) => {
  try {
    const users = await User.find().select("-password").sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: users.length,
      data: users
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  signupUser,
  loginUser,
  loginWithGoogle,
  getUserProfile,
  getAllUsers
};
