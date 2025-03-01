import React, { useState, useEffect } from "react";
import {
  Card,
  Row,
  Col,
  Button,
  message,
  Popconfirm,
  Typography,
  Space,
  Modal,
  Form,
  Input,
  Spin,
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
} from "../../Slices/AdminApi";

const { Title, Paragraph } = Typography;

const Category = () => {
  const {
    data: categories,
    isLoading,
    error,
    refetch,
  } = useGetAllCategoriesQuery();
  const [addCategory] = useAddCategoryMutation();
  const [deleteCategory] = useDeleteCategoryMutation();
  const [editCategory] = useEditCategoryMutation();
  const [selectedCategoryId, setSelectedCategoryId] = useState(null);
  const [isAddModalVisible, setIsAddModalVisible] = useState(false);
  const [isViewModalVisible, setIsViewModalVisible] = useState(false);
  const [isEditModalVisible, setIsEditModalVisible] = useState(false);

  const [addForm] = Form.useForm();
  const [editForm] = Form.useForm();

  const {
    data: categoryDetails,
    isLoading: isLoadingDetails,
    refetch: refetchCategoryDetails,
  } = useGetCategoryByIdQuery(selectedCategoryId, {
    skip: !selectedCategoryId,
  });

  const categoryList = categories?.category || [];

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

  const handleView = (categoryId) => {
    setSelectedCategoryId(categoryId);
    setIsViewModalVisible(true);
    refetchCategoryDetails();
  };

  const handleEdit = (categoryId) => {
    setSelectedCategoryId(categoryId);
    setIsEditModalVisible(true);
    refetchCategoryDetails();
  };

  const handleEditCategory = async (values) => {
    try {
      await editCategory({
        categoryId: selectedCategoryId,
        ...values,
      }).unwrap();
      message.success("Category updated successfully!");
      setIsEditModalVisible(false);
      refetch();
    } catch (error) {
      message.error("Failed to update category!");
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteCategory(id).unwrap();
      message.success("Category deleted successfully!");
      refetch();
    } catch (error) {
      message.error("Failed to delete category!");
    }
  };

  return (
    <div style={{ padding: "24px", maxWidth: "1200px", margin: "auto" }}>
      {/* Header Section */}
      <Row
        justify="space-between"
        align="middle"
        style={{ marginBottom: "24px" }}
      >
        <Title level={2} style={{ margin: 0 }}>
          Course Categories
        </Title>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={() => setIsAddModalVisible(true)}
        >
          Add Category
        </Button>
      </Row>

      {/* Loading and Error Handling */}
      {isLoading ? (
        <Spin
          size="large"
          style={{ display: "block", textAlign: "center", marginTop: "50px" }}
        />
      ) : error ? (
        <p style={{ textAlign: "center", color: "red" }}>
          Error fetching categories!
        </p>
      ) : (
        <Row gutter={[16, 16]} justify="center">
          {categoryList.map((category) => (
            <Col key={category.id} xs={24} sm={12} md={8} lg={6}>
              <Card
                title={
                  <Title level={5} style={{ marginBottom: 0 }}>
                    {category.name}
                  </Title>
                }
                bordered={false}
                hoverable
                style={{
                  textAlign: "center",
                  borderRadius: "8px",
                  boxShadow: "0px 4px 8px rgba(0, 0, 0, 0.1)",
                  minHeight: "200px",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                }}
              >
                <Paragraph ellipsis={{ rows: 2 }}>
                  {category.description}
                </Paragraph>

                {/* Action Buttons */}
                <Space
                  direction="vertical"
                  size="middle"
                  style={{ width: "100%", display: "flex", marginTop: "12px" }}
                >
                  <Button
                    block
                    icon={<EyeOutlined />}
                    onClick={() => handleView(category._id)}
                  >
                    View
                  </Button>

                  <Button
                    block
                    icon={<EditOutlined />}
                    onClick={() => handleEdit(category._id)}
                  >
                    Edit
                  </Button>

                  <Popconfirm
                    title="Are you sure you want to delete this category?"
                    onConfirm={() => handleDelete(category._id)}
                    okText="Yes"
                    cancelText="No"
                  >
                    <Button block danger icon={<DeleteOutlined />}>
                      Delete
                    </Button>
                  </Popconfirm>
                </Space>
              </Card>
            </Col>
          ))}
        </Row>
      )}

      {/* Add Category Modal */}
      <Modal
        title="Add New Category"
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

          <Form.Item>
            <Button type="primary" htmlType="submit" block>
              Add Category
            </Button>
          </Form.Item>
        </Form>
      </Modal>

      {/* View Category Modal */}
      <Modal
        title="Category Details"
        open={isViewModalVisible}
        onCancel={() => setIsViewModalVisible(false)}
        footer={[
          <Button key="close" onClick={() => setIsViewModalVisible(false)}>
            Close
          </Button>,
        ]}
        width={600}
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
          </Descriptions>
        ) : (
          <p>No category details found.</p>
        )}
      </Modal>

      {/* Edit Category Modal */}
      <Modal
        title="Edit Category"
        open={isEditModalVisible}
        onCancel={() => setIsEditModalVisible(false)}
        footer={null}
      >
        {isLoadingDetails ? (
          <div style={{ textAlign: "center", padding: "20px" }}>
            <Spin size="large" />
          </div>
        ) : (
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

            <Form.Item>
              <Button type="primary" htmlType="submit" block>
                Update Category
              </Button>
            </Form.Item>
          </Form>
        )}
      </Modal>
    </div>
  );
};

export default Category;
