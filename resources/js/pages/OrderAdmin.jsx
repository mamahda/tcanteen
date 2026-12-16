import React from "react";
import MainLayout from "../layout/MainLayoutAdmin";
import Dashboard from "../components/OrderDetailsAdmin";

export default function OrderPageAdmin({ initialOrders = [] }) {
  return (
    <MainLayout>
      <Dashboard initialOrders={initialOrders} />
    </MainLayout>
  );
}
