const { default: mongoose } = require('mongoose');
const Category = require('../models/categoryModel')

const getCategoryWithFullParentHierarchy = async (categoryId) => {
  const category = await Category.findById(categoryId).populate("parentCategory", "name parentCategory");

  if (!category) return null;

  return {
    _id: category._id,
    name: category.name,
    description: category.description,
    parentCategory: category.parentCategory
      ? await getCategoryWithFullParentHierarchy(category.parentCategory._id)
      : null
  };
};

const addCategory = async (req, res) => {
  try {
    const { name, description, parentCategory } = req.body;

    const categoryExist = await Category.findOne({ name: name });

    if (categoryExist) {
      return res.status(400).json({ message: "Category already exists!" });
    }

    const newCategory = new Category({
      name: name,
      description: description,
      parentCategory: parentCategory || null,
    });

    await newCategory.save();

    return res.status(201).json({ message: "Category added successfully!", category: newCategory });
  } catch (error) {
    console.log(error.message);
    res.status(500).json({ message: error.message });
  }
};


const editCategory = async (req, res) => {
  try {
    const { categoryId } = req.params;
    const { name, description, parentCategory } = req.body;

    if (!mongoose.Types.ObjectId.isValid(categoryId)) {
      return res.status(400).json({ message: "Invalid category ID" });
    }

    const category = await Category.findById(categoryId);
    if (!category) {
      return res.status(404).json({ message: "Category not found!" });
    }

    if (parentCategory) {
      if (!mongoose.Types.ObjectId.isValid(parentCategory)) {
        return res.status(400).json({ message: "Invalid parent category ID" });
      }

      if (parentCategory === categoryId) {
        return res.status(400).json({ message: "A category cannot be its own parent" });
      }

      const parentExists = await Category.findById(parentCategory);
      if (!parentExists) {
        return res.status(404).json({ message: "Parent category not found" });
      }
    }

    category.name = name || category.name;
    category.description = description || category.description;
    category.parentCategory = parentCategory || category.parentCategory;

    await category.save();
    const updatedCategory = await Category.findById(category._id).populate("parentCategory");

    return res.status(200).json({
      message: "Category updated successfully!",
      category: updatedCategory,
    });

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

const getAllCategory = async (req, res) => {
  try {
    const categories = await Category.find({}).populate("parentCategory", "name");

    if (categories.length === 0) {
      return res.status(404).json({ message: "No categories found!" });
    }

    return res.status(200).json({ categories });
  } catch (error) {
    console.error(error.message);
    return res.status(500).json({ message: "Internal Server Error" });
  }
};

const viewCategory = async (req, res) => {
  try {
      const { categoryId } = req.params;

      if (!mongoose.Types.ObjectId.isValid(categoryId)) {
          return res.status(400).json({ message: "Invalid category ID" });
      }

      const categoryHierarchy = await getCategoryWithFullParentHierarchy(categoryId);

      if (!categoryHierarchy) {
          return res.status(404).json({ message: "Category not found!" });
      }

      return res.status(200).json({ category: categoryHierarchy });
  } catch (error) {
      console.error(error.message);
      return res.status(500).json({ message: "Internal Server Error" });
  }
};


module.exports = { addCategory, editCategory, deleteCategory, getAllCategory, viewCategory }