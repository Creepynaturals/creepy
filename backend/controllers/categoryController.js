const { default: mongoose } = require('mongoose');
const Category = require('../models/categoryModel')

const addCategory = async(req,res) =>{
    try{
      const { name,description } = req.body;

      const categoryExist = await Category.findOne({name:name})

      if(categoryExist){
        return res.status(400).json({message:"category already exists!"})
      }

      const newCategory = new Category({
        name:name,
        description:description
      })

      await newCategory.save();

      return res.status(200).json({message:"category added successfully!"})
    }
    catch(error){
        console.log(error.message)
        res.status(500).json({message:error.message})
    }
}

const editCategory = async (req, res) => {
  try {
    const { categoryId } = req.params; // Validate ObjectId format
    if (!mongoose.Types.ObjectId.isValid(categoryId)) {
      return res.status(400).json({ message: "Invalid category ID" });
    }
    const category = await Category.findById(categoryId);
    if (!category) {
      return res.status(404).json({ message: "Category not found!" });
    } // Update category fields
    category.name = req.body.name || category.name;
    category.description = req.body.description || category.description;
    await category.save();
    return res
      .status(200)
      .json({ message: "Category updated successfully!", category });
  } catch (error) {
    console.error(error.message);
    return res.status(500).json({ message: "Internal Server Error" });
  }
};

const deleteCategory = async (req, res) => {
    try {
        const { categoryId } = req.params;

        const category = await Category.findById(categoryId);
        if (!category) {
            return res.status(404).json({ message: "Category not found!" });
        }

        await Category.findByIdAndDelete(categoryId);

        return res.status(200).json({ message: "Category deleted successfully!" });
    } catch (error) {
        console.error("Error deleting category:", error.message);
        return res.status(500).json({ message: error.message });
    }
};

const getAllCategory = async(req,res) =>{
    try{
      const category = await Category.find({})

      if(!category){
        return res.status(404).json({message:"category not found!"})
      }

      return res.status(200).json({category})
    }
    catch(error){
        console.log(error.message)
        return res.status(500).json({message:error.message})
    }
}

const viewCategory = async(req,res) =>{
    try{
      const { categoryId } = req.params;

      const id = new mongoose.Types.ObjectId(categoryId)

      const category = await Category.findById({_id:id})

      if(!category){
        return res.status(404).json({message:"category not found!"})
      }

      return res.status(200).json({category})
    }
    catch(error){
        console.log(error.message)
        return res.status(500).json({message:error.message})
    }
}

module.exports = { addCategory,editCategory,deleteCategory,getAllCategory,viewCategory }