import React from "react";
import { Head } from "@inertiajs/react";
import MainLayout from "../layout/MainLayoutAdmin";
import Dashboard from "../components/OrderDetailsAdmin";

export default function OrderPageAdmin({ initialOrders = [] }) {
  return (
    <MainLayout>
      <Head title="Order" />
      <Dashboard initialOrders={initialOrders} />
    </MainLayout>
  );
}
