const mongoose = require('mongoose')

const couponSchema = mongoose.Schema({
    coupon_code: {
        type: Number,
    },
    coupon_type: {
        enum: ["fixed", "percentage"],
        default: "percentage",
    },
    max_times:{
        type:Number,
        default:1
    },
    remain:{
        type:Number
    },
    percentage:{
        type:Number
    },
    status:{
        type:String,
        enum: ["active", "expired","not-active"],
        default: "not-active",
    },
    min_order:{
        type:String
    },
    expiry:{
        type:Date
    }
})

const Coupon = mongoose.model('Coupon', couponSchema)

module.exports = Coupon;