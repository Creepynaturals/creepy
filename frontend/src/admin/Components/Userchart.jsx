import React from "react";
import { Card } from "antd";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";

const data = [
  { year: 2002, value: 2 },
  { year: 2003, value: 3.5 },
  { year: 2004, value: 2.8 },
  { year: 2005, value: 1.8 },
  { year: 2006, value: 2.5 },
  { year: 2007, value: 3 },
  { year: 2008, value: 3.8 },
  { year: 2009, value: 2.2 },
];

const SplineAreaChart = () => {
  return (
    <Card title="Spline Area Chart" style={{ margin: 20, padding: 20 }}>
      <ResponsiveContainer width="100%" height={200}>
        <AreaChart data={data}>
          <defs>
            <linearGradient id="colorBlue" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#597ef7" stopOpacity={0.8} />
              <stop offset="95%" stopColor="#597ef7" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="year" />
          <YAxis />
          <Tooltip />
          <Area
            type="monotone"
            dataKey="value"
            stroke="#597ef7"
            fillOpacity={1}
            fill="url(#colorBlue)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </Card>
  );
};

export default SplineAreaChart;
