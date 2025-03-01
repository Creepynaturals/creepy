const express = require('express')
const { adminLogin,adminLogout,getAllusers } = require('../controllers/adminController')
const { addCategory,editCategory,deleteCategory,viewCategory,getAllCategory } = require('../controllers/categoryController')
const authenticateAdmin = require('../middlewares/adminMiddleware')

const adminroute = express.Router();

adminroute.get('/users',authenticateAdmin,getAllusers)
adminroute.get('/all-categories',authenticateAdmin,getAllCategory)
adminroute.get('/category/:categoryId',authenticateAdmin,viewCategory)

adminroute.post('/login',adminLogin)
adminroute.post('/logout',adminLogout)
adminroute.post('/add-category',authenticateAdmin,addCategory)
adminroute.put('/edit-category/:categoryId',authenticateAdmin,editCategory)

adminroute.delete('/delete/:categoryId',authenticateAdmin,deleteCategory)


module.exports = adminroute;