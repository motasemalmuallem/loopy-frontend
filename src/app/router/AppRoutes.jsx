import { Route, Routes } from "react-router";
import HomePage from "@/features/home/pages/HomePage.jsx";
import NotFoundPage from "./NotFoundPage.jsx";

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
