import React, { useState, useEffect } from "react";
import {
  Table,
  Button,
  message,
  Modal,
  Form,
  Input,
  Spin,
  Typography,
  Row,
  Col,
  Select,
  Empty,
  Descriptions,
} from "antd";
import {
  EyeOutlined,
  EditOutlined,
  DeleteOutlined,
  PlusOutlined,
} from "@ant-design/icons";
import {
  useGetAllCategoriesQuery,
  useAddCategoryMutation,
  useDeleteCategoryMutation,
  useGetCategoryByIdQuery,
  useEditCategoryMutation,
  useGetCategoriesForParentSelectionQuery
} from "../../../../frontend/src/Slices/AdminApi";

const { Title } = Typography;

const Category = () => {
  const {
    data: category,
    isLoading,
    error,
    refetch,
  } = useGetAllCategoriesQuery();

  const categories = category?.categories;

  const [addCategory, { isLoading: isAddingCategory }] = useAddCategoryMutation();
  const [deleteCategory] = useDeleteCategoryMutation();
  const [editCategory, { isLoading: isEditingCategory }] = useEditCategoryMutation();

  const [selectedCategoryId, setSelectedCategoryId] = useState(null);
  const [isAddModalVisible, setIsAddModalVisible] = useState(false);
  const [isViewModalVisible, setIsViewModalVisible] = useState(false);
  const [isEditModalVisible, setIsEditModalVisible] = useState(false);
  const [isDeleteModalVisible, setIsDeleteModalVisible] = useState(false);

  // Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [addForm] = Form.useForm();
  const [editForm] = Form.useForm();

  const {
    data: categoryDetails,
    isLoading: isLoadingDetails,
    refetch: refetchCategoryDetails,
  } = useGetCategoryByIdQuery(selectedCategoryId, {
    skip: !selectedCategoryId,
  });

  const { data: parentCategoriesData, isLoading: isLoadingParentCategories } = useGetCategoriesForParentSelectionQuery(
    selectedCategoryId,
    { skip: !selectedCategoryId }
  );

  const isChildOfCategory = (categoryId, potentialParentId) => {
    const category = categories?.find(cat => cat._id === categoryId);
    if (!category || !category.parentCategory) return false;

    if (category.parentCategory._id === potentialParentId) return true;

    // Recursively check if parent is a child of the potential parent
    return isChildOfCategory(category.parentCategory._id, potentialParentId);
  };


  // Clear form data when modal is closed
  const handleAddModalClose = () => {
    setIsAddModalVisible(false);
    addForm.resetFields(); // Clear form data to fix cache issue
  };

  const handleEditModalClose = () => {
    setIsEditModalVisible(false);
    editForm.resetFields(); // Clear form data to fix cache issue
  };

  useEffect(() => {
    if (isEditModalVisible && categoryDetails?.category) {
      editForm.setFieldsValue({
        name: categoryDetails.category.name,
        description: categoryDetails.category.description,
      });
    }
  }, [isEditModalVisible, categoryDetails, editForm]);

  const handleAddCategory = async (values) => {
    try {
      await addCategory(values).unwrap();
      message.success("Category added successfully!");
      setIsAddModalVisible(false);
      addForm.resetFields();
      refetch();
      // Reset to first page to show the newly added category
      setCurrentPage(1);
    } catch (error) {
      message.error("Failed to add category!");
    }
  };



  const handleEditCategory = async (values) => {
    try {
      const payload = {
        categoryId: selectedCategoryId,
        name: values.name,
        description: values.description,
      };

      // Only include parentCategory if it's selected
      if (values.parentCategory) {
        payload.parentCategory = values.parentCategory;
      } else {
        // Explicitly set to null if no parent is selected
        payload.parentCategory = null;
      }

      await editCategory(payload).unwrap();
      message.success("Category updated successfully!");
      setIsEditModalVisible(false);
      editForm.resetFields();
      refetch(); // Refresh category list
    } catch (error) {
      message.error(error?.data?.message || "Failed to update category!");
    }
  };

  const handleDelete = async () => {
    try {
      await deleteCategory(selectedCategoryId).unwrap();
      message.success("Category deleted successfully!");
      setIsDeleteModalVisible(false);
      refetch();

      // Handle pagination after deletion
      const totalItems = sortedCategories?.length || 0;
      const totalPages = Math.ceil((totalItems - 1) / pageSize);
      if (currentPage > totalPages && totalPages > 0) {
        setCurrentPage(totalPages);
      }
    } catch (error) {
      message.error("Failed to delete category!");
    }
  };

  const displayCategoryHierarchy = (category) => {
    let hierarchy = [];
    while (category.parentCategory) {
      hierarchy.push(category.parentCategory.name);
      category = category.parentCategory;
    }
    return hierarchy.reverse().join(" > ");
  };

  // Sort categories to show recent ones at the top
  const sortedCategories = categories?.slice().sort((a, b) => {
    // Assuming categories have createdAt or updatedAt field
    // If not available, you can sort by _id which is typically ObjectId with timestamp
    const dateA = new Date(a.createdAt || a.updatedAt || a._id);
    const dateB = new Date(b.createdAt || b.updatedAt || b._id);
    return dateB - dateA; // Descending order (recent first)
  });

  // Pagination configuration
  const paginationConfig = {
    current: currentPage,
    pageSize: pageSize,
    total: sortedCategories?.length || 0,
    showSizeChanger: true,
    showQuickJumper: true,
    pageSizeOptions: ['10', '20', '50', '100'],
    onChange: (page, size) => {
      setCurrentPage(page);
      if (size !== pageSize) {
        setPageSize(size);
        setCurrentPage(1); // Reset to first page when page size changes
      }
    },
    onShowSizeChange: (current, size) => {
      setPageSize(size);
      setCurrentPage(1); // Reset to first page when page size changes
    },
  };

  const handleEditModalOpen = (category) => {
    setSelectedCategoryId(category._id);

    editForm.setFieldsValue({
      name: category.name,
      description: category.description,
      parentCategory: category.parentCategory?._id || null
    });

    setIsEditModalVisible(true);
  };


  const columns = [
    {
      title: "S.No",
      key: "serialNumber",
      align: "center",
      width: 80,
      render: (text, record, index) => {
        // Calculate serial number based on current page and page size
        return (currentPage - 1) * pageSize + index + 1;
      },
    },
    {
      title: "Category Name",
      dataIndex: "name",
      key: "name",
      align: "center",
    },
    {
      title: "Description",
      dataIndex: "description",
      key: "description",
      align: "center",
      width: 300,
      ellipsis: {
        showTitle: false,
      },
      render: (text) => (
        <span style={{ whiteSpace: "normal", wordWrap: "break-word" }}>
          {text}
        </span>
      ),
    },
    {
      title: "Actions",
      key: "actions",
      align: "center",
      render: (text, record) => (
        <Row gutter={[8, 8]} justify="center">
          <Col>
            <Button
              icon={<EyeOutlined />}
              onClick={() => {
                setSelectedCategoryId(record._id);
                setIsViewModalVisible(true);
                refetchCategoryDetails();
              }}
            >
              View
            </Button>
          </Col>
          <Col>
            <Button
              icon={<EditOutlined />}
              onClick={() => handleEditModalOpen(record)}
            >
              Edit
            </Button>
          </Col>
          <Col>
            <Button
              icon={<DeleteOutlined />}
              danger
              onClick={() => {
                setSelectedCategoryId(record._id);
                setIsDeleteModalVisible(true);
              }}
            >
              Delete
            </Button>
          </Col>
        </Row>
      ),
    },
  ];

  return (
    <div style={{ padding: "16px", maxWidth: "1600px", margin: "auto" }}>
      <Row justify="space-between" align="middle" gutter={[16, 16]}>
        <Col xs={24} sm={12}>
        </Col>
        <Col xs={24} sm={12} style={{ textAlign: "right" }}>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => setIsAddModalVisible(true)}
            style={{
              backgroundColor: "#006d75",
              borderColor: "#006d75",
            }}
          >
            Add Category
          </Button>
        </Col>
      </Row>
      {isLoading ? (
        <Spin
          size="large"
          style={{ display: "block", textAlign: "center", marginTop: "20px" }}
        />
      ) : error ? (
        <Empty description="Failed to load Categories" />
      ) : (
        <Table
          columns={columns}
          dataSource={sortedCategories || []}
          rowKey="_id"
          style={{ marginTop: "20px" }}
          scroll={{ x: "max-content" }}
          pagination={paginationConfig}
        />
      )}

      {/* Add Category Modal */}
      <Modal
        title="Add Category"
        open={isAddModalVisible}
        onCancel={handleAddModalClose}
        footer={null}
        destroyOnClose={true} // This helps prevent cache issues
      >
        <Form form={addForm} layout="vertical" onFinish={handleAddCategory}>
          <Form.Item
            label="Category Name"
            name="name"
            rules={[
              { required: true, message: "Please enter the category name" },
              { max: 150, message: "category cannot exceed 150 characters" },
            ]}
          >
            <Input maxLength={150} showCount />
          </Form.Item>
          <Form.Item
            label="Description"
            name="description"
            rules={[
              { required: true, message: "Please enter the description" },
              { max: 300, message: "Description cannot exceed 300 characters" }
            ]}
          >
            <Input.TextArea rows={3} maxLength={300} showCount />
          </Form.Item>
          <Form.Item label="Parent Category" name="parentCategory">
            <Select allowClear placeholder="Select parent category">
              {categories?.map((cat) => (
                <Select.Option key={cat._id} value={cat._id}>
                  {cat.name}
                </Select.Option>
              ))}
            </Select>
          </Form.Item>
          <Button
            type="primary"
            style={{ backgroundColor: "#006d75" }}
            htmlType="submit"
            block
            loading={isAddingCategory}
          >
            {isAddingCategory ? "Adding Category..." : "Add Category"}
          </Button>
        </Form>
      </Modal>

      <Modal
        title="Category Details"
        open={isViewModalVisible}
        onCancel={() => setIsViewModalVisible(false)}
        footer={null}
        centered
      >
        {isLoadingDetails ? (
          <div style={{ textAlign: "center", padding: "20px" }}>
            <Spin size="large" />
          </div>
        ) : categoryDetails?.category ? (
          <Descriptions bordered column={1}>
            <Descriptions.Item label="Name">
              {categoryDetails.category.name}
            </Descriptions.Item>
            <Descriptions.Item label="Description">
              {categoryDetails.category.description}
            </Descriptions.Item>

            {/* Check if the category is a subcategory */}
            {categoryDetails.category.parentCategory ? (
              <Descriptions.Item label="Parent Category">
                {displayCategoryHierarchy(categoryDetails.category)}
              </Descriptions.Item>
            ) : (
              <Descriptions.Item label="Category Type">
                <strong>Top-Level Category</strong>
              </Descriptions.Item>
            )}
          </Descriptions>
        ) : (
          <p style={{ textAlign: "center", color: "#888", fontSize: "14px" }}>
            No category details found.
          </p>
        )}
      </Modal>

      <Modal
        title="Edit Category"
        open={isEditModalVisible}
        onCancel={handleEditModalClose}
        footer={null}
        destroyOnClose={true} // This helps prevent cache issues
      >
        <Form form={editForm} layout="vertical" onFinish={handleEditCategory}>
          <Form.Item
            label="Category Name"
            name="name"
            rules={[
              { required: true, message: "Please enter the category name" },
              { max: 150, message: "Category name cannot exceed 150 characters" }
            ]}
          >
            <Input
              showCount
              maxLength={150}
            />
          </Form.Item>

          <Form.Item
            label="Description"
            name="description"
            rules={[
              { required: true, message: "Please enter the description" },
              { max: 300, message: "Description cannot exceed 300 characters" }
            ]}
          >
            <Input.TextArea
              rows={3}
              showCount
              maxLength={300}
            />
          </Form.Item>

          <Form.Item
            label="Parent Category"
            name="parentCategory"
            help="Select a parent category or leave empty for root category"
          >
            <Select
              placeholder="Select parent category (optional)"
              allowClear
              showSearch
              loading={isLoadingParentCategories}
              filterOption={(input, option) =>
                option?.children?.toLowerCase().indexOf(input.toLowerCase()) >= 0
              }
            >
              {parentCategoriesData?.categories?.map((category) => (
                <Select.Option key={category._id} value={category._id}>
                  {category.name}
                </Select.Option>
              ))}
            </Select>
          </Form.Item>
          <Button
            type="primary"
            htmlType="submit"
            block
            loading={isEditingCategory}
            style={{
              backgroundColor: "#006d75",
              borderColor: "#006d75",
            }}
          >
            {isEditingCategory ? "Updating Category..." : "Update Category"}
          </Button>
        </Form>
      </Modal>

      <Modal
        title="Confirm Deletion"
        open={isDeleteModalVisible}
        onOk={handleDelete}
        onCancel={() => setIsDeleteModalVisible(false)}
        okText="Yes, Delete"
        okType="danger"
        cancelText="Cancel"
      >
        <p>
          Are you sure you want to delete this category? This action cannot be
          undone.
        </p>
      </Modal>
    </div>
  );
};

export default Category;