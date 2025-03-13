import React from "react";
import { Card, Typography, Spin, Row, Col, Table } from "antd";
import { AppstoreOutlined } from "@ant-design/icons";
import { useGetAllCategoriesQuery } from "../../../../frontend/src/Slices/AdminApi";

const { Title } = Typography;

const TotalCategoriesTable = () => {
  const { data: categoriesData, isLoading } = useGetAllCategoriesQuery();

  const tableData =
    categoriesData?.categories?.map((category, index) => ({
      key: category._id,
      index: index + 1,
      name: category.name,
      description: category.description || "No description",
      parentCategory: category.parentCategory?.name || "None",
    })) || [];

  const columns = [
    {
      title: "No.",
      dataIndex: "index",
      key: "index",
      align: "center",
      width: 80,
    },
    {
      title: "Category Name",
      dataIndex: "name",
      key: "name",
      align: "center",
      width: 200,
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
      title: "Parent Category",
      dataIndex: "parentCategory",
      key: "parentCategory",
      align: "center",
      width: 200,
    },
  ];

  return (
    <>
      <Row justify="center" style={{ marginBottom: 20 }}>
        <Col>
          <Title
            level={4}
            style={{
              color: "#0c0847",
              textAlign: "center",
              display: "flex",
              alignItems: "center",
              gap: "10px",
            }}
          >
            <AppstoreOutlined style={{ color: "#0c0847", fontSize: "24px" }} />
            Available Categories
          </Title>
        </Col>
      </Row>

      {isLoading ? (
        <Row justify="center" style={{ height: 200 }}>
          <Spin size="large" />
        </Row>
      ) : (
        <Table
          columns={columns}
          dataSource={tableData}
          pagination={{ pageSize: 5, responsive: true }}
          bordered
          rowClassName={(record, index) =>
            index % 2 === 0 ? "table-row-light" : "table-row-dark"
          }
          style={{
            borderRadius: "8px",
            overflowX: "auto",
          }}
          scroll={{ x: "max-content" }}
        />
      )}

      <style>
        {`
    .table-row-light {
      background-color: #f9f9f9;
    }
    .table-row-dark {
      background-color: #ffffff;
    }
    .ant-table-thead > tr > th {
      background: #0c0847 !important;
      color: #fff !important;
      font-weight: bold !important;
    }
    .ant-table-tbody > tr:hover {
      background: rgba(12, 8, 71, 0.1) !important;
    }
    @media (max-width: 768px) {
      .ant-table {
        font-size: 12px;
      }
      .ant-table-thead > tr > th {
        font-size: 12px;
      }
    }
  `}
      </style>
    </>
  );
};

export default TotalCategoriesTable;
