import React, { useState } from "react";
import {
  Modal,
  Button,
  Input,
  Select,
  Typography,
  Form,
  Upload,
  Steps,
  Card,
  Row,
  Col,
} from "antd";
import {
  PlusOutlined,
  UploadOutlined,
  EyeOutlined,
  EditOutlined,
  DeleteOutlined,
} from "@ant-design/icons";
import { useNavigate } from "react-router-dom";

const { Option } = Select;
const { Step } = Steps;
const { Title, Paragraph } = Typography;

const AdminCourse = () => {
  const [isCourseModalOpen, setIsCourseModalOpen] = useState(false);
  const [isLessonModalOpen, setIsLessonModalOpen] = useState(false);
  const [lessons, setLessons] = useState([
    { id: 1, title: "", video: null, duration: "", description: "" },
  ]);
  const [courses, setCourses] = useState([]);
  const [courseImage, setCourseImage] = useState(null);
  const [form] = Form.useForm();
  const [lessonForm] = Form.useForm();
  const navigate = useNavigate();

  const categories = ["Programming", "Design", "Marketing"];

  const showCourseModal = () => setIsCourseModalOpen(true);
  const closeCourseModal = () => setIsCourseModalOpen(false);

  const showLessonModal = () => setIsLessonModalOpen(true);
  const closeLessonModal = () => setIsLessonModalOpen(false);

  const addLesson = () => {
    setLessons([
      ...lessons,
      {
        id: lessons.length + 1,
        title: "",
        video: null,
        duration: "",
        description: "",
      },
    ]);
  };

  const handleLessonChange = (index, field, value) => {
    const updatedLessons = [...lessons];
    updatedLessons[index][field] = value;
    setLessons(updatedLessons);
  };

  const handleImageUpload = (info) => {
    setCourseImage(info.file);
  };

  const handleSaveCourse = () => {
    form
      .validateFields()
      .then((values) => {
        const newCourse = {
          id: courses.length + 1,
          ...values,
          image: courseImage,
          lessons,
        };
        setCourses([...courses, newCourse]);
        closeCourseModal();
        form.resetFields();
        setCourseImage(null);
        setLessons([
          { id: 1, title: "", video: null, duration: "", description: "" },
        ]);
      })
      .catch((error) => console.log("Validation Failed:", error));
  };

  return (
    <div style={{ padding: "20px" }}>

        <Row
          justify="space-between"
          align="middle"
          style={{ marginBottom: "24px" }}
        >
          <Title level={2} style={{ margin: 0 }}>
            Course Details
          </Title>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={showCourseModal}
          >
            Add Course
          </Button>
        </Row>


      <Row gutter={[16, 16]}>
        {courses.map((course) => (
          <Col key={course.id} xs={24} sm={12} md={8} lg={6}>
            <Card
              cover={
                course.image ? (
                  <img
                    alt="Course"
                    src={URL.createObjectURL(course.image)}
                    style={{ height: "150px", objectFit: "cover" }}
                  />
                ) : (
                  <div
                    style={{
                      height: "150px",
                      background: "#f0f0f0",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    No Image
                  </div>
                )
              }
              actions={[
                <EyeOutlined
                  key="view"
                  onClick={() => navigate("/admin/course/details")}
                />,
                <EditOutlined key="edit" />,
                <DeleteOutlined key="delete" />,
              ]}
            >
              <Card.Meta title={course.name} description={course.description} />
            </Card>
          </Col>
        ))}
      </Row>

      {/* Course Modal */}
      <Modal
        title="Add Course"
        open={isCourseModalOpen}
        onCancel={closeCourseModal}
        footer={null}
      >
        <Form layout="vertical" form={form}>
          <Form.Item
            label="Course Name"
            name="name"
            rules={[{ required: true, message: "Please enter course name" }]}
          >
            <Input placeholder="Enter course name" />
          </Form.Item>
          <Form.Item
            label="Description"
            name="description"
            rules={[{ required: true, message: "Please enter description" }]}
          >
            <Input.TextArea placeholder="Enter course description" />
          </Form.Item>
          <Form.Item
            label="Category"
            name="category"
            rules={[{ required: true, message: "Please select a category" }]}
          >
            <Select placeholder="Select category">
              {categories.map((cat) => (
                <Option key={cat} value={cat}>
                  {cat}
                </Option>
              ))}
            </Select>
          </Form.Item>
          <Form.Item
            label="Price"
            name="price"
            rules={[{ required: true, message: "Please enter price" }]}
          >
            <Input type="number" placeholder="Enter price" />
          </Form.Item>
          <Form.Item
            label="Duration"
            name="duration"
            rules={[{ required: true, message: "Please enter duration" }]}
          >
            <Input placeholder="Enter course duration" />
          </Form.Item>
          <Form.Item label="Upload Course Image">
            <Upload beforeUpload={() => false} onChange={handleImageUpload}>
              <Button icon={<UploadOutlined />}>Upload Image</Button>
            </Upload>
          </Form.Item>
          <Button type="dashed" onClick={showLessonModal}>
            Add Lesson
          </Button>
          <Button
            type="primary"
            onClick={handleSaveCourse}
            style={{ marginLeft: 10 }}
          >
            Save Course
          </Button>
        </Form>
      </Modal>

      {/* Lesson Modal */}
      <Modal
        title="Add Lessons"
        open={isLessonModalOpen}
        onCancel={closeLessonModal}
        footer={null}
        width={600}
        bodyStyle={{ maxHeight: "60vh", overflowY: "auto" }}
      >
        <Form layout="vertical" form={lessonForm}>
          <Steps direction="vertical" current={lessons.length - 1}>
            {lessons.map((lesson, index) => (
              <Step
                key={lesson.id}
                title={`Lesson ${lesson.id}`}
                description={
                  <>
                    <Form.Item
                      label="Title"
                      rules={[
                        {
                          required: true,
                          message: "Please enter lesson title",
                        },
                      ]}
                    >
                      <Input
                        placeholder="Enter lesson title"
                        value={lesson.title}
                        onChange={(e) =>
                          handleLessonChange(index, "title", e.target.value)
                        }
                      />
                    </Form.Item>
                    <Form.Item label="Upload Video">
                      <Upload
                        beforeUpload={() => false}
                        onChange={(info) =>
                          handleLessonChange(index, "video", info.file)
                        }
                      >
                        <Button icon={<UploadOutlined />}>Upload Video</Button>
                      </Upload>
                    </Form.Item>
                    <Form.Item
                      label="Duration"
                      rules={[
                        {
                          required: true,
                          message: "Please enter lesson duration",
                        },
                      ]}
                    >
                      <Input
                        placeholder="Enter lesson duration"
                        value={lesson.duration}
                        onChange={(e) =>
                          handleLessonChange(index, "duration", e.target.value)
                        }
                      />
                    </Form.Item>
                    <Form.Item label="Description">
                      <Input.TextArea
                        placeholder="Enter lesson description"
                        value={lesson.description}
                        onChange={(e) =>
                          handleLessonChange(
                            index,
                            "description",
                            e.target.value
                          )
                        }
                      />
                    </Form.Item>
                  </>
                }
              />
            ))}
          </Steps>
        </Form>
        <Button
          type="dashed"
          icon={<PlusOutlined />}
          onClick={addLesson}
          style={{ width: "100%", marginTop: 10 }}
        >
          Add Another Lesson
        </Button>
        <Button
          type="primary"
          onClick={closeLessonModal}
          style={{ marginTop: 10 }}
        >
          Save Lessons
        </Button>
      </Modal>
    </div>
  );
};

export default AdminCourse;
