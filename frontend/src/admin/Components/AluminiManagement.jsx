import React, { useState } from "react";
import { Form, Input, Button, Upload, Table, Modal, message } from "antd";
import {
  UploadOutlined,
  EditOutlined,
  DeleteOutlined,
} from "@ant-design/icons";
import {
  useGetAlumniQuery,
  useAddAlumniMutation,
  useEditAlumniMutation,
  useDeleteAlumniMutation,
} from "../../../../frontend/src/Slices/AdminApi";

const AlumniManagement = () => {
  const [form] = Form.useForm();
  const { data: alumniData, isLoading, refetch } = useGetAlumniQuery();
  const [addAlumni] = useAddAlumniMutation();
  const [editAlumni] = useEditAlumniMutation();
  const [deleteAlumni] = useDeleteAlumniMutation();

  const [isModalVisible, setIsModalVisible] = useState(false);
  const [editingAlumni, setEditingAlumni] = useState(null);
  const [imageFile, setImageFile] = useState(null);

  const alumniList = alumniData?.allAlumni || [];

  const onFinish = async (values) => {
    const formData = new FormData();
    formData.append("name", values.name);
    formData.append("description", values.description);
    if (imageFile) {
      formData.append("image", imageFile);
    }

    try {
      if (editingAlumni) {
        // Update existing alumni
        formData.append("alumniId", editingAlumni._id);
        await editAlumni(formData).unwrap();
        message.success("Alumni updated successfully");
      } else {
        // Add new alumni
        await addAlumni(formData).unwrap();
        message.success("Alumni added successfully");
      }

      form.resetFields();
      setImageFile(null);
      setEditingAlumni(null);
      setIsModalVisible(false);
      refetch();
    } catch (error) {
      message.error(error.data?.message || "An error occurred");
    }
  };

  const beforeUpload = (file) => {
    setImageFile(file);
    return false; // Prevent automatic upload
  };

  const handleEdit = (record) => {
    setEditingAlumni(record);
    form.setFieldsValue({
      name: record.name,
      description: record.description,
    });
    setIsModalVisible(true);
  };

  const handleDelete = async (id) => {
    Modal.confirm({
      title: "Delete Alumni",
      content: "Are you sure you want to delete this alumni?",
      okText: "Yes",
      cancelText: "No",
      async onOk() {
        try {
          await deleteAlumni(id).unwrap();
          message.success("Alumni deleted successfully");
          refetch();
        } catch (error) {
          message.error(error.data?.message || "Failed to delete alumni");
        }
      },
    });
  };

  const columns = [
    {
      title: "Image",
      dataIndex: "image",
      key: "image",
      render: (image) => (
        <img
          src={image}
          alt="alumni"
          style={{ width: 50, height: 50, borderRadius: "50%" }}
        />
      ),
    },
    {
      title: "Name",
      dataIndex: "name",
      key: "name",
    },
    {
      title: "Description",
      dataIndex: "description",
      key: "description",
    },
    {
      title: "Actions",
      key: "actions",
      render: (_, record) => (
        <div>
          <Button
            type="link"
            icon={<EditOutlined />}
            onClick={() => handleEdit(record)}
          />
          <Button
            type="link"
            danger
            icon={<DeleteOutlined />}
            onClick={() => handleDelete(record._id)}
          />
        </div>
      ),
    },
  ];

  return (
    <div style={{ padding: "20px"}}>
      <Button
        type="primary"
        onClick={() => {
          setIsModalVisible(true);
          setEditingAlumni(null);
        }}
        style={{ marginBottom: "20px",backgroundColor:"rgb(0, 109, 117)" }}
      >
        Add Alumni
      </Button>

      <Table
        columns={columns}
        dataSource={alumniList}
        rowKey="_id"
        loading={isLoading}
      />

      <Modal
        title={editingAlumni ? "Edit Alumni" : "Add Alumni"}
        visible={isModalVisible}
        onCancel={() => {
          setIsModalVisible(false);
          form.resetFields();
          setImageFile(null);
          setEditingAlumni(null);
        }}
        footer={null}
      >
        <Form form={form} layout="vertical" onFinish={onFinish}>
          <Form.Item
            name="name"
            label="Alumni Name"
            rules={[
              { required: true, message: "Please input the alumni name!" },
            ]}
          >
            <Input placeholder="Enter alumni name" />
          </Form.Item>

          <Form.Item
            name="description"
            label="Description"
            rules={[
              { required: true, message: "Please input the description!" },
            ]}
          >
            <Input.TextArea rows={4} placeholder="Enter alumni description" />
          </Form.Item>

          <Form.Item
            label="Image"
            rules={[
              { required: !editingAlumni, message: "Please upload an image!" },
            ]}
          >
            <Upload
              beforeUpload={beforeUpload}
              listType="picture"
              maxCount={1}
              accept="image/*"
            >
              <Button icon={<UploadOutlined />}>Upload Image</Button>
            </Upload>
            {editingAlumni && !imageFile && (
              <img
                src={editingAlumni.image}
                alt="current"
                style={{ width: 50, height: 50, marginTop: 10 }}
              />
            )}
            {imageFile && (
              <img
                src={URL.createObjectURL(imageFile)}
                alt="preview"
                style={{ width: 50, height: 50, marginTop: 10 }}
              />
            )}
          </Form.Item>

          <Form.Item>
            <Button type="primary" htmlType="submit">
              {editingAlumni ? "Update" : "Submit"}
            </Button>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default AlumniManagement;
