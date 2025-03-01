const express = require('express')
const { adminLogin,adminLogout,getAllusers } = require('../controllers/adminController')
const { addCategory,editCategory,deleteCategory,viewCategory,getAllCategory } = require('../controllers/categoryController')
const { addCourse,deleteCourse,viewCourses,getAllcourses } = require('../controllers/courseController')

const authenticateAdmin = require('../middlewares/adminMiddleware')

const adminroute = express.Router();

adminroute.get('/users',authenticateAdmin,getAllusers)
adminroute.get('/all-categories',authenticateAdmin,getAllCategory)
adminroute.get('/category/:categoryId',authenticateAdmin,viewCategory)
adminroute.get('/all-course',authenticateAdmin,getAllcourses)
adminroute.get('/course/:courseId',authenticateAdmin,viewCourses)

adminroute.post('/login',adminLogin)
adminroute.post('/logout',adminLogout)
adminroute.post('/add-category',authenticateAdmin,addCategory)
adminroute.put('/edit-category/:categoryId',authenticateAdmin,editCategory)
adminroute.post('/course',authenticateAdmin,addCourse)

adminroute.delete('/delete/:categoryId',authenticateAdmin,deleteCategory)
adminroute.delete('/course/:courseId',authenticateAdmin,deleteCourse)


module.exports = adminroute;