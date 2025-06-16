import React, { useState, useEffect } from "react";
import {
    Modal,
    Button,
    Input,
    Select,
    Form,
    Upload,
    Steps,
    Divider,
    message,
} from "antd";
import { PlusOutlined, UploadOutlined, MinusCircleOutlined } from "@ant-design/icons";
import { useAddOfflineCourseMutation } from "../../../../frontend/src/Slices/AdminApi";

const { Option } = Select;
const { Step } = Steps;

const OfflineCourseModal = ({
    isOfflineCourseModal,
    isOfflineLessons,
    onCloseOffline,
    onNext,
    onOfflineCourseCreated,
    categories,
}) => {
    const [form] = Form.useForm();
    const [courseImage, setCourseImage] = useState(null);
    const [coursePdf, setCoursePdf] = useState(null);
    const [lessons, setLessons] = useState([]);
    const [addOfflineCourse, { isLoading }] = useAddOfflineCourseMutation();

    console.log(categories, "category");

    useEffect(() => {
        if (isOfflineLessons && lessons.length === 0) {
            addLesson();
        }
    }, [isOfflineLessons]);

    // File validation functions
    const validateImageFile = (file) => {
        const validImageTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
        const isValidType = validImageTypes.includes(file.type);
        const isValidSize = file.size / 1024 / 1024 < 5; // 5MB limit

        if (!isValidType) {
            message.error('Please upload a valid image file (JPEG, JPG, PNG, GIF, or WebP)');
            return false;
        }
        if (!isValidSize) {
            message.error('Image file size must be smaller than 5MB');
            return false;
        }
        return true;
    };

    const validatePdfFile = (file, maxSizeMB = 10) => {
        const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
        const isValidSize = file.size / 1024 / 1024 < maxSizeMB;

        if (!isPdf) {
            message.error('Please upload a valid PDF file');
            return false;
        }
        if (!isValidSize) {
            message.error(`PDF file size must be smaller than ${maxSizeMB}MB`);
            return false;
        }
        return true;
    };

    const validateVideoFile = (file) => {
        const validVideoTypes = ['video/mp4', 'video/avi', 'video/mov', 'video/wmv', 'video/flv', 'video/webm', 'video/mkv'];
        const isValidType = validVideoTypes.includes(file.type);
        const isValidSize = file.size / 1024 / 1024 < 100; // 100MB limit for videos

        if (!isValidType) {
            message.error('Please upload a valid video file (MP4, AVI, MOV, WMV, FLV, WebM, MKV)');
            return false;
        }
        if (!isValidSize) {
            message.error('Video file size must be smaller than 100MB');
            return false;
        }
        return true;
    };

    // File upload handlers
    const handleImageUpload = ({ file, fileList }) => {
        if (file.status === 'removed') {
            setCourseImage(null);
            console.log("Course image removed");
            return;
        }

        if (validateImageFile(file)) {
            setCourseImage(file);
            console.log("Course image set:", file);
        }
    };

    const addLesson = () => {
        const newLesson = {
            id: lessons.length + 1,
            title: "",
            video: null,
            duration: "",
            description: "",
            attachments: [],
        };
        setLessons([...lessons, newLesson]);
        console.log("Lesson added:", newLesson);
    };

    const removeLesson = (indexToRemove) => {
        if (lessons.length <= 1) {
            message.warning("At least one lesson is required");
            return;
        }

        const updatedLessons = lessons.filter((_, index) => index !== indexToRemove);
        // Re-assign IDs to maintain sequential order
        const reorderedLessons = updatedLessons.map((lesson, index) => ({
            ...lesson,
            id: index + 1
        }));

        setLessons(reorderedLessons);
        message.success("Lesson removed successfully");
        console.log("Lesson removed, updated lessons:", reorderedLessons);
    };

    const handleLessonChange = (index, field, value) => {
        const updatedLessons = [...lessons];
        updatedLessons[index][field] = value;
        setLessons(updatedLessons);
        console.log(`Updated lesson ${index}, field ${field}:`, value);
    };



    const resetForm = () => {
        form.resetFields();
        setLessons([]);
        setCourseImage(null);
        setCoursePdf(null);
    };

    const handleSubmitOfflineCourse = async () => {
        try {
            const values = await form.validateFields();
            console.log(values, 'vall')

            if (!courseImage) {
                message.error("Please upload a course image");
                return;
            }

            // Prepare FormData for multipart/form-data
            const formData = new FormData();
            formData.append("courseName", values.name);
            formData.append("description", values.description);
            formData.append("price", values.price);
            formData.append("duration", values.duration);

            // Append files
            formData.append("course_image", courseImage);
            formData.append("course_pdf", coursePdf); // Add this only if your backend expects course_pdf

            // Serialize syllabus, keyPoints, certificates as JSON strings
            formData.append("syllabus", JSON.stringify(values.syllabus));
            formData.append("certificates", values.certificates || "");

            // Submit using RTK Mutation
            const result = await addOfflineCourse(formData).unwrap();
            console
            message.success("Offline course added successfully!");
            onCloseOffline(); // Close the modal
            form.resetFields();
        } catch (error) {
            console.error(error);
            message.error("Failed to add course. Please check your input.");
        }
    };


    return (
        <>
            {/* Course Details Modal */}
            <Modal
                title="Course Details"
                open={isOfflineCourseModal}
                onCancel={onCloseOffline}
                footer={[
                    <Button key="cancel" onClick={onCloseOffline}>
                        Cancel
                    </Button>,
                    <Button
                        key="submit"
                        type="primary"
                        loading={isLoading}
                        onClick={handleSubmitOfflineCourse}
                        style={{
                            backgroundColor: "#006d75",
                            borderColor: "#006d75",
                        }}
                    >
                        Submit
                    </Button>

                ]}
            >
                <Form layout="vertical" form={form}>
                    <Form.Item
                        label="Course Name"
                        name="name"
                        rules={[
                            { required: true, message: "Please enter course name" },
                            { max: 60, message: "Course name must be less than 60 characters" }
                        ]}
                    >
                        <Input placeholder="Enter course name" />
                    </Form.Item>

                    <Form.Item
                        label="Description"
                        name="description"
                        rules={[
                            { required: true, message: "Please enter description" },
                            { max: 300, message: "Description must be less than 300 characters" }
                        ]}
                    >
                        <Input.TextArea placeholder="Enter course description" />
                    </Form.Item>


                    <Form.Item
                        label="Price"
                        name="price"
                        rules={[
                            { required: true, message: "Please enter price" },
                            {
                                validator: (_, value) => {
                                    if (value && parseFloat(value) > 0) {
                                        return Promise.resolve();
                                    }
                                    return Promise.reject(new Error('Price must be greater than 0'));
                                }
                            }
                        ]}
                    >
                        <Input
                            type="number"
                            min="1"
                            step="1"
                            placeholder="Enter price"
                        />
                    </Form.Item>

                    <Form.Item
                        label="Duration (in minutes)"
                        name="duration"
                        rules={[
                            { required: true, message: "Please enter duration" },
                            {
                                validator: (_, value) => {
                                    if (value && parseFloat(value) > 0) {
                                        return Promise.resolve();
                                    }
                                    return Promise.reject(new Error('Duration must be greater than 0'));
                                }
                            }
                        ]}
                    >
                        <Input
                            type="number"
                            min="1"
                            step="1"
                            placeholder="Enter course duration"
                        />
                    </Form.Item>
                    <Form.Item
                        label="Upload Course Image"
                        required
                        tooltip="Course image is required"
                    >
                        <Upload
                            accept="image/jpeg,image/jpg,image/png,image/gif,image/webp"
                            beforeUpload={() => false}
                            onChange={handleImageUpload}
                            maxCount={1}
                            fileList={
                                courseImage
                                    ? [{
                                        uid: "image-1",
                                        name: courseImage.name,
                                        status: "done",
                                        url: courseImage.url || URL.createObjectURL(courseImage)
                                    }]
                                    : []
                            }
                        >
                            <Button icon={<UploadOutlined />}>Upload Image</Button>
                        </Upload>
                    </Form.Item>

                    <Form.List name="syllabus">
                        {(fields, { add, remove }) => (
                            <>
                                <div style={{ marginBottom: 8, fontWeight: 'bold' }}>Syllabus</div>
                                {fields.map(({ key, name, ...restField }) => (
                                    <div key={key} style={{ marginBottom: 16, border: '1px solid #f0f0f0', padding: 16, borderRadius: 8 }}>
                                        <Form.Item
                                            {...restField}
                                            name={[name, "lesson_name"]}
                                            label="Lesson Name"
                                            rules={[{ required: true, message: "Please enter lesson name" }]}
                                        >
                                            <Input placeholder="Enter lesson name" />
                                        </Form.Item>

                                        {/* Nested keys inside each lesson */}
                                        <Form.List name={[name, "lesson_keys"]}>
                                            {(keyFields, { add: addKey, remove: removeKey }) => (
                                                <>
                                                    {keyFields.map((kf, idx) => (
                                                        <Form.Item
                                                            key={kf.key}
                                                            label={idx === 0 ? "Lesson Keys" : ""}
                                                            required
                                                            style={{ marginBottom: 8 }}
                                                        >
                                                            <Input.Group compact style={{ display: 'flex' }}>
                                                                <Form.Item
                                                                    name={[kf.name]}
                                                                    noStyle
                                                                    rules={[{ required: true, message: "Please enter key" }]}
                                                                >
                                                                    <Input placeholder="Enter key" style={{ width: 'calc(100% - 32px)' }} />
                                                                </Form.Item>
                                                                <Button danger type="text" icon={<MinusCircleOutlined />} onClick={() => removeKey(kf.name)} />
                                                            </Input.Group>
                                                        </Form.Item>
                                                    ))}
                                                    <Form.Item>
                                                        <Button
                                                            type="dashed"
                                                            onClick={() => addKey()}
                                                            block
                                                            icon={<PlusOutlined />}
                                                            style={{ width: '100%' }}
                                                        >
                                                            Add Lesson Key
                                                        </Button>
                                                    </Form.Item>
                                                </>
                                            )}
                                        </Form.List>

                                        <Button type="link" danger onClick={() => remove(name)} icon={<MinusCircleOutlined />}>
                                            Remove Lesson
                                        </Button>
                                    </div>
                                ))}

                                <Form.Item>
                                    <Button type="dashed" onClick={() => add()} block icon={<PlusOutlined />}>
                                        Add Lesson
                                    </Button>
                                </Form.Item>
                            </>
                        )}
                    </Form.List>


                </Form>
            </Modal>

        </>
    );
};

export default OfflineCourseModal;