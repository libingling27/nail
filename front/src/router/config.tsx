import type { RouteObject } from "react-router-dom";
import NotFound from "../pages/NotFound";
import LoginPage from "../pages/login/page";
import Dashboard from "../pages/dashboard/page";
import DiseasesPage from "../pages/diseases/page";
import DetectionPage from "../pages/detection/page";
import ReportsPage from "../pages/reports/page";
import ConsultationPage from "../pages/consultation/page";
import AdminUsersPage from "../pages/admin/users/page";

const routes: RouteObject[] = [
  { path: "/login", element: <LoginPage /> },
  { path: "/", element: <Dashboard /> },
  { path: "/diseases", element: <DiseasesPage /> },
  { path: "/detection", element: <DetectionPage /> },
  { path: "/reports", element: <ReportsPage /> },
  { path: "/consultation", element: <ConsultationPage /> },
  { path: "/admin/users", element: <AdminUsersPage /> },
  { path: "*", element: <NotFound /> },
];

export default routes;
