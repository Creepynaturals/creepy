const express = require('express')
const { adminLogin,adminLogout,getAllusers } = require('../controllers/adminController')

const adminroute = express.Router();

adminroute.get('/users',getAllusers)

adminroute.post('/login',adminLogin)
adminroute.post('/logout',adminLogout)

module.exports = adminroute;