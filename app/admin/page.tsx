import { Suspense } from "react";
import type { Metadata } from "next";
import AdminPanel from "./AdminPanel";
import "./admin.css";

export const metadata: Metadata = {
  title: "Admin | ATOM Robotics Club",
  description: "Restricted admin panel for managing members, blogs and events.",
  robots: { index: false, follow: false },
};

export default function AdminPage() {
  return (
    <Suspense fallback={null}>
      <AdminPanel />
    </Suspense>
  );
}
