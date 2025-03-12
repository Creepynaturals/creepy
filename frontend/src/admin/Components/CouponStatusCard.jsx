import { Card, Col, Row, Typography } from "antd";
import { useGetCouponsQuery } from "../../../../frontend/src/Slices/AdminApi";
import moment from "moment";

const { Title } = Typography;

// Wave Pattern SVG
const WavePattern = ({ color }) => (
  <svg
    viewBox="0 0 500 150"
    preserveAspectRatio="none"
    style={{
      position: "absolute",
      bottom: 0,
      left: 0,
      width: "100%",
      height: "150px",
    }}
  >
    <path
      d="M0,100 C150,180 350,20 500,100 L500,150 L0,150 Z"
      fill={color}
    ></path>
  </svg>
);

const CouponStatusCard = ({ title, count, color }) => (
  <Col xs={24} sm={24} md={12} lg={8} xl={8} xxl={6}>
    <Card
      className="shadow-lg border-0 relative"
      hoverable
      style={{
        height: "100%",
        minHeight: "220px",
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        position: "relative",
        textAlign: "center",
        borderRadius: "12px",
      }}
    >
      <Title level={4} className="mb-1 text-nowrap">
        {title}
      </Title>
      <Title level={2} style={{ color, fontWeight: "bold" }}>
        {count}
      </Title>
      <WavePattern color={color} />
    </Card>
  </Col>
);

const CouponStatusCards = () => {
  const { data: couponData, isLoading, isError } = useGetCouponsQuery();

  if (isLoading) return <div>Loading coupons...</div>;
  if (isError) return <div>Error loading coupons</div>;

  const today = moment().startOf("day"); // Normalize today to midnight
  const coupons = couponData?.coupon || [];

  const totalCoupons = coupons.length;
  const activeCoupons = coupons.filter(
    (c) => moment(c.expiry).isSameOrAfter(today)
  ).length;
  const inactiveCoupons = coupons.filter(
    (c) =>  moment(c.expiry).isBefore(today)
  ).length;

  console.log("Coupons Data:", coupons);
  console.log("Active Coupons:", activeCoupons);
  console.log("Inactive Coupons:", inactiveCoupons);

  return (
    <div style={{ width: "100%", padding: "20px" }}>
      <div className="container-fluid">
        <Row gutter={[24, 24]} justify="center">
          <CouponStatusCard
            title="Total Coupons"
            count={totalCoupons}
            color="#d3adf7"
          />
          <CouponStatusCard
            title="Active Coupons"
            count={activeCoupons}
            color="#b7eb8f"
          />
          <CouponStatusCard
            title="Inactive Coupons"
            count={inactiveCoupons}
            color="#ffa39e"
          />
        </Row>
      </div>
    </div>
  );
};

export default CouponStatusCards;
