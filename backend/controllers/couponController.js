const Coupon = require('../models/couponModel')

const addCoupon = async (req, res) => {
    try {
        const { coupon_code, coupon_type, max_times, remain, percentage, status, min_order, expiry } = req.body;

        if (!coupon_code || !percentage || !expiry) {
            return res.status(400).json({ message: "Coupon code, percentage, and expiry date are required." });
        }

        const existingCoupon = await Coupon.findOne({ coupon_code });
        if (existingCoupon) {
            return res.status(400).json({ message: "Coupon code already exists." });
        }

        const newCoupon = new Coupon({
            coupon_code,
            coupon_type,
            max_times,
            remain: remain || max_times,
            percentage,
            status,
            min_order,
            expiry
        });

        await newCoupon.save();

        return res.status(201).json({ message: "Coupon added successfully", coupon: newCoupon });
    } catch (error) {
        console.error(error.message);
        return res.status(500).json({ message: "Internal Server Error" });
    }
};

const editCoupon = async (req, res) => {
    try {
        const { id } = req.params;
        const { coupon_code, coupon_type, max_times, remain, percentage, status, min_order, expiry } = req.body;

        if (!coupon_code || !percentage || !expiry) {
            return res.status(400).json({ message: "Coupon code, percentage, and expiry date are required." });
        }

        const existingCoupon = await Coupon.findById(id);
        if (!existingCoupon) {
            return res.status(404).json({ message: "Coupon not found" });
        }

        existingCoupon.coupon_code = coupon_code;
        existingCoupon.coupon_type = coupon_type;
        existingCoupon.max_times = max_times;
        existingCoupon.remain = remain;
        existingCoupon.percentage = percentage;
        existingCoupon.status = status;
        existingCoupon.min_order = min_order;
        existingCoupon.expiry = expiry;

        await existingCoupon.save();

        return res.status(200).json({ message: "Coupon updated successfully", coupon: existingCoupon });
    } catch (error) {
        console.error(error.message);
        return res.status(500).json({ message: "Internal Server Error" });
    }
};

const deleteCoupon = async (req, res) => {
    try {
        const { couponId } = req.params;

        const coupon = await Coupon.findById(couponId);
        if (!coupon) {
            return res.status(404).json({ message: "Category not found!" });
        }

        await Coupon.findByIdAndDelete(couponId);

        return res.status(200).json({ message: "Category deleted successfully!" });
    } catch (error) {
        console.error("Error deleting category:", error.message);
        return res.status(500).json({ message: error.message });
    }
}

const getCoupon = async (req, res) => {
    try {
        const coupon = await Coupon.find({})
        if (!coupon) {
            return res.status(404).json({ message: "coupon not found!" })
        }

        return res.status(200).json({ coupon })
    }
    catch (error) {
        console.log(error.message)
        return res.status(500).json({ message: error.message })
    }
}

const viewCoupon = async (req, res) => {
    try {

        const { couponId } = req.params;
        const coupon = await Coupon.findById({ _id: couponId })
        if (!coupon) {
            return res.status(404).json({ message: "coupon not found" })
        }
        return res.status(200).json({ coupon })
    }
    
    catch (error) {
        console.log(error.message)
        return res.status(500).json({ message: error.message })
    }
}

module.exports = {
    addCoupon,
    editCoupon,
    deleteCoupon,
    editCoupon,
    getCoupon,
    viewCoupon
}

