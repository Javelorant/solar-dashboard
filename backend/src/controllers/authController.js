const jwt  = require('jsonwebtoken');
const User = require('../models/User');

const signToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });

exports.register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password)
      return res.status(400).json({ error: 'name, email and password are required' });

    const exists = await User.findOne({ email });
    if (exists) return res.status(409).json({ error: 'Email already registered' });

    const passwordHash = await User.hashPassword(password);
    const user = await User.create({
      name, email, passwordHash,
      sites: [{
        siteName: 'My Solar Site',
        location: 'Main Building',
        panelCount: 12,
        installCost: 15000,
        systemCapacity_kW: 10,
        gridRate: 0.13,
      }],
    });

    const token = signToken(user._id);
    res.status(201).json({ success: true, token, user });
  } catch (err) { next(err); }
};

exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password)
      return res.status(400).json({ error: 'email and password are required' });

    const user = await User.findOne({ email }).select('+passwordHash');
    if (!user || !(await user.comparePassword(password)))
      return res.status(401).json({ error: 'Invalid email or password' });

    const token = signToken(user._id);
    res.json({ success: true, token, user });
  } catch (err) { next(err); }
};

exports.getMe = async (req, res, next) => {
  try {
    res.json({ success: true, user: req.user });
  } catch (err) { next(err); }
};

exports.addSite = async (req, res, next) => {
  try {
    const { siteName, location, panelCount, installCost, systemCapacity_kW, gridRate } = req.body;
    req.user.sites.push({ siteName, location, panelCount, installCost, systemCapacity_kW, gridRate });
    await req.user.save();
    res.status(201).json({ success: true, sites: req.user.sites });
  } catch (err) { next(err); }
};
