import React, { useState } from 'react';
import { Modal, Form, Input, Checkbox, Button, message } from 'antd';
import { useAddUserMutation } from '../../Slices/AdminApi';

const UserModal = ({ isModalOpen, handleCancel }) => {
    const [form] = Form.useForm();
    const [otpModalVisible, setOtpModalVisible] = useState(false);
    const [userData, setUserData] = useState(null);
    const [addUser, { isLoading }] = useAddUserMutation();

    const onFinish = async (values) => {
        try {
            const response = await addUser(values).unwrap();
            message.success('User added successfully!');
            setUserData(response);
            setOtpModalVisible(true); // Open OTP modal
            form.resetFields(); // Reset form fields after submission
        } catch (error) {
            message.error(error.data?.message || 'Failed to add user!');
        }
    };

    return (
        <>
            {/* Add User Modal */}
            <Modal title="Add User" open={isModalOpen} onCancel={handleCancel} footer={null}>
                <Form
                    form={form}
                    name="basic"
                    layout="vertical"
                    initialValues={{ remember: true }}
                    onFinish={onFinish}
                    autoComplete="off"
                >
                    <Form.Item label="Username" name="username" rules={[{ required: true, message: 'Please input your username!' }]}>
                        <Input />
                    </Form.Item>

                    <Form.Item label="Email" name="email" rules={[{ required: true, message: 'Please enter your email!' }, { type: 'email', message: 'Please enter a valid email!' }]} >
                        <Input />
                    </Form.Item>

                    <Form.Item label="Mobile" name="mobile" rules={[{ required: true, message: 'Please enter your mobile number!' }, { pattern: /^[0-9]{10}$/, message: 'Enter a valid 10-digit mobile number!' }]}>
                        <Input />
                    </Form.Item>

                    <Form.Item label="Password" name="password" rules={[{ required: true, message: 'Please input your password!' }]}>
                        <Input.Password />
                    </Form.Item>

                    <Form.Item label="Confirm Password" name="confirmPassword" dependencies={['password']} rules={[
                        { required: true, message: 'Please confirm your password!' },
                        ({ getFieldValue }) => ({
                            validator(_, value) {
                                if (!value || getFieldValue('password') === value) {
                                    return Promise.resolve();
                                }
                                return Promise.reject(new Error('Passwords do not match!'));
                            }
                        })
                    ]}>
                        <Input.Password />
                    </Form.Item>

                    <Form.Item name="remember" valuePropName="checked">
                        <Checkbox>Remember me</Checkbox>
                    </Form.Item>

                    <Form.Item>
                        <Button type="primary" htmlType="submit" loading={isLoading}>
                            Submit
                        </Button>
                    </Form.Item>
                </Form>
            </Modal>

            {/* OTP Verification Modal */}
            <Modal title="OTP Verification" open={otpModalVisible} onCancel={() => setOtpModalVisible(false)} footer={null}>
                <Form layout="vertical">
                    <Form.Item label="Enter OTP" name="otp" rules={[{ required: true, message: 'Please enter the OTP!' }]}>
                        <Input />
                    </Form.Item>
                    <Form.Item>
                        <Button type="primary">Verify OTP</Button>
                    </Form.Item>
                </Form>
            </Modal>
        </>
    );
};

export default UserModal;
