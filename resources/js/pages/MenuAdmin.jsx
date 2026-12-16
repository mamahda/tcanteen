import React from "react";
import MainLayout from "../layout/MainLayoutAdmin";
import MenuCardAdmin from "../components/MenuAdminCard";

export default function MenuPage({ initialMenus = [] }) {
  return (
    <MainLayout>
      <MenuCardAdmin initialMenus={initialMenus} />
    </MainLayout>
  );
}
