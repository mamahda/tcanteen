import React from "react";
import { Head } from "@inertiajs/react";
import MainLayout from "../layout/MainLayoutAdmin";
import MenuCardAdmin from "../components/MenuAdminCard";

export default function MenuPage({ initialMenus = [] }) {
  return (
    <MainLayout>
      <Head title="Kelola menu" />
      <MenuCardAdmin initialMenus={initialMenus} />
    </MainLayout>
  );
}
