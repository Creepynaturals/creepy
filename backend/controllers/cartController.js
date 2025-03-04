const Cart = require('../models/cartModel')
const User = require('../models/userModal')
const Course = require('../models/courseModel')

const addToCart = async (req, res) => {
    try {
        const { courseId } = req.params;

        const userId = req.user._id;

        if (!userId || !courseId) {
            return res.status(400).json({ message: "userId and courseId are required!!" });
        }

        const user = await User.findById(userId);
        if (!user) {
            return res.status(401).json({ message: "Unauthorized user! Please log in to confirm your authorization." });
        }

        const course = await Course.findById(courseId);
        if (!course) {
            return res.status(404).json({ message: "Course not found!" });
        }

        let cart = await Cart.findOne({ user: userId });

        if (!cart) {
            cart = new Cart({
                user: userId,
                courses: [{ course: courseId, price: course.price }]
            });
        } else {
            const isCourseInCart = cart.courses.some(item => item.course.toString() === courseId);
            if (isCourseInCart) {
                return res.status(400).json({ message: "Course is already in the cart!" });
            }

            cart.courses.push({ course: courseId, price: course.price });
        }

        await cart.save();

        return res.status(200).json({ message: "Course added to cart successfully!", cart });
    } catch (error) {
        console.error(error.message);
        return res.status(500).json({ message: "Internal Server Error", error: error.message });
    }
};

const removeFromCart = async (req, res) => {
    try {
        const { courseId } = req.params;

        const userId = req.user._id;

        const cart = await Cart.findOne({ user: userId, "courses.course": courseId });

        if (!cart) {
            return res.status(404).json({ message: "Course not found in your cart" });
        }

        await Cart.updateOne(
            { user: userId },
            { $pull: { courses: { course: courseId } } }
        );

        return res.status(200).json({ message: "Course removed from cart successfully!" });

    } catch (error) {
        console.error(error.message);
        return res.status(500).json({ message: "Internal Server Error", error: error.message });
    }
};

const getCart = async (req, res) => {
    try {
        const userId = req.user._id;

        const cart = await Cart.findOne({ user: userId }).populate('courses.course')

        if (cart) {
            return res.status(200).json({ cart })
        }

    }
    catch (error) {
        console.log(error.message)
        return res.status(500).json({ message: error.message })
    }
}


module.exports = {
    addToCart,
    removeFromCart,
    getCart
}