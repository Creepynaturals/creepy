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

  const [addCategory] = useAddCategoryMutation();
  const [deleteCategory] = useDeleteCategoryMutation();
  const [editCategory] = useEditCategoryMutation();
  const [selectedCategoryId, setSelectedCategoryId] = useState(null);
  const [isAddModalVisible, setIsAddModalVisible] = useState(false);
  const [isViewModalVisible, setIsViewModalVisible] = useState(false);
  const [isEditModalVisible, setIsEditModalVisible] = useState(false);
  const [isDeleteModalVisible, setIsDeleteModalVisible] = useState(false);

  const [addForm] = Form.useForm();
  const [editForm] = Form.useForm();

  const {
    data: categoryDetails,
    isLoading: isLoadingDetails,
    refetch: refetchCategoryDetails,
  } = useGetCategoryByIdQuery(selectedCategoryId, {
    skip: !selectedCategoryId,
  });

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
    } catch (error) {
      message.error("Failed to add category!");
    }
  };

  const handleEditCategory = async (values) => {
    try {
      await editCategory({
        categoryId: selectedCategoryId,
        ...values,
      }).unwrap();
      message.success("Category updated successfully!");
      setIsEditModalVisible(false);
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


  const columns = [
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
              onClick={() => {
                setSelectedCategoryId(record._id);
                setIsEditModalVisible(true);
                refetchCategoryDetails();
              }}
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
    <div style={{ padding: "16px", maxWidth: "1200px", margin: "auto" }}>
      <Row justify="space-between" align="middle" gutter={[16, 16]}>
        <Col xs={24} sm={12}>
          <Title level={2}>Course Categories</Title>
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
          dataSource={categories || []}
          rowKey="_id"
          style={{ marginTop: "20px" }}
          scroll={{ x: "max-content" }}
        />
      )}
      {/* Add Category Modal */}
      <Modal
        title="Add Category"
        open={isAddModalVisible}
        onCancel={() => setIsAddModalVisible(false)}
        footer={null}
      >
        <Form form={addForm} layout="vertical" onFinish={handleAddCategory}>
          <Form.Item
            label="Category Name"
            name="name"
            rules={[
              { required: true, message: "Please enter the category name" },
            ]}
          >
            <Input />
          </Form.Item>
          <Form.Item
            label="Description"
            name="description"
            rules={[
              { required: true, message: "Please enter the description" },
            ]}
          >
            <Input.TextArea rows={3} />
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
          >
            Add Category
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
        onCancel={() => setIsEditModalVisible(false)}
        footer={null}
      >
        <Form form={editForm} layout="vertical" onFinish={handleEditCategory}>
          <Form.Item
            label="Category Name"
            name="name"
            rules={[
              { required: true, message: "Please enter the category name" },
            ]}
          >
            <Input />
          </Form.Item>
          <Form.Item
            label="Description"
            name="description"
            rules={[
              { required: true, message: "Please enter the description" },
            ]}
          >
            <Input.TextArea rows={3} />
          </Form.Item>
          <Button
            type="primary"
            htmlType="submit"
            block
            loading={isLoading}
            style={{
              backgroundColor: "#006d75",
              borderColor: "#006d75",
            }}
          >
            Update Category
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
