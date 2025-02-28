const Course = require('../models/courseModel')

const getAllcourses = async(req,res) =>{
    try{
       const courses = await Course.find({})
       if(!courses){
        return res.status(404).json({message:"courses not found"})
       }

       return res.status(200).json({courses})
    }
    catch(error){
        console.log(error.message)
        return res.status(500).json({message:error.message})
    }
}

module.exports = {
    getAllcourses
}