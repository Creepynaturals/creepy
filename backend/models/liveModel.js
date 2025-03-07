const mongoose = require('mongoose')

const liveSchema = mongoose.Schema({
    live_video_url:{
        type:String
    },
    createdAt: {
        type: Date,
        default: Date.now,
        required: true
    },
},{ timestamps:true})

const Live = mongoose.model('Live',liveSchema)
module.exports = Live;