import React from 'react';
import { Button, Typography, Result } from 'antd';
import { FrownOutlined } from '@ant-design/icons';
import { ErrorBoundary as ReactErrorBoundary } from 'react-error-boundary';

const { Paragraph } = Typography;

const ErrorFallback = ({ error }) => {
  return (
    <Result
      status="500"
      title="Oops! Something went wrong"
      subTitle="We're sorry, but something unexpected happened. Please try refreshing the page."
      icon={<FrownOutlined style={{ fontSize: 60, color: '#e74c3c' }} />}
      extra={[
        <Button type="primary" onClick={() => window.location.reload()} key="refresh">
          Refresh Page
        </Button>
      ]}
    >
    </Result>
  );
};

const ErrorBoundary = ({ children }) => {
  return (
    <ReactErrorBoundary
      FallbackComponent={ErrorFallback}
      onError={(error, info) => {
        console.error('Error caught by boundary:', error, info);
      }}
    >
      {children}
    </ReactErrorBoundary>
  );
};

export default ErrorBoundary;
