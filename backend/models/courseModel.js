const mongoose = require('mongoose')

const courseModel = mongoose.Schema({
    name:{
        type:String,
        unique:true
    },
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    category:{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Category',
        required: true
    },
    price:{
        type:String,
        required:true
    },
    course_description:{
        type:String,
    },
    course_label:{
        type:String
    },
    course_lesson:{
        type:Number,
    },
    course_duration:{
        type:Number
    },
    course_link:{
        type:String
    }
},{ timestamps:true })

const Course = mongoose.model('Course',courseModel)
module.exports = Course;