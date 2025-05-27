const mongoose = require('mongoose')

const alumniSchema = mongoose.Schema({
    name:{
        type:String
    },
    image:{
        type:String
    },
    description:{
        type:String
    }
})

const Alumni = mongoose.model('Alumni',alumniSchema)
module.exports = Alumni;