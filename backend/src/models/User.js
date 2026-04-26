const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const siteSchema = new mongoose.Schema({
  siteName: { type: String, required: true },
  location: { type: String },
  panelCount: { type: Number, default: 12 },
  installCost: { type: Number, default: 15000 },
  systemCapacity_kW: { type: Number, default: 10 },
  gridRate: { type: Number, default: 0.13 },
}, { _id: true });

const userSchema = new mongoose.Schema({
  name:         { type: String, required: true },
  email:        { type: String, required: true, unique: true, lowercase: true },
  passwordHash: { type: String, required: true },
  role:         { type: String, enum: ['owner', 'installer', 'admin'], default: 'owner' },
  sites:        [siteSchema],
}, { timestamps: true });

userSchema.methods.comparePassword = function (password) {
  return bcrypt.compare(password, this.passwordHash);
};

userSchema.statics.hashPassword = async (password) => {
  const salt = await bcrypt.genSalt(10);
  return bcrypt.hash(password, salt);
};

// Strip sensitive fields from JSON output
userSchema.set('toJSON', {
  transform(doc, ret) {
    delete ret.passwordHash;
    return ret;
  },
});

module.exports = mongoose.model('User', userSchema);
