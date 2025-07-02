import React,{ useEffect} from "react";
import { Navigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { message } from "antd";

const ProtectedRoute = ({ element }) => {

    const { userInfo, isBlocked, blockMessage } = useSelector((state) => state.userAuth);
    // useEffect(() => {
    //     if (isBlocked && blockMessage) {
    //         message.error(blockMessage);
    //     }
    // }, [isBlocked, blockMessage]);

    // if (isBlocked) {
    //     message.error('Your Account is blocked!, Please contact the administrator')
    //     return <Navigate to="/login" replace />;
    // }

    if (!userInfo) {
        return <Navigate to="/login" />;
    }
    return element;

};

export default ProtectedRoute;