const mongoose = require('mongoose')

const deviceSchema = mongoose.Schema({
    ipAddress: {
        type: String,
        required: true
    },
    browserFingerprint: {
        type: String,
        default: null
    },
    lastLogin: {
        type: Date,
        default: Date.now
    }
})

const Device = mongoose.model('Device', deviceSchema)
module.exports = Device;