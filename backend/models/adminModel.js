const mongoose = require('mongoose')

const adminSchema = new mongoose.Schema({
  email: {
    type: String,
    unique: true
  },
  passkey: {
    type: String
  },
  profileImage: {
    type: String
  },
  lastLogin: {
    type: Date,
    default: null,
  },
  resetPasswordOTP: {
    type: String,
  },
  resetPasswordExpiry: {
    type: Date,
  },

})

const Admin = new mongoose.model('Admin', adminSchema)
module.exports = Admin