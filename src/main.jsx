import { createRoot } from "react-dom/client";
import { BrowserRouter, HashRouter, Route, Routes } from "react-router-dom";
import "./index.css";
import { AuthProvider } from "./lib/auth.jsx";
import { ToastProvider } from "./components/ui.jsx";
import Layout from "./components/Layout.jsx";
import Home from "./pages/Home.jsx";
import { NewsDetail, NewsList } from "./pages/News.jsx";
import { AlbumDetail, AlbumList } from "./pages/Activities.jsx";
import Commanders from "./pages/Commanders.jsx";
import Documents from "./pages/Documents.jsx";
import { History, Schools, Vision } from "./pages/Static.jsx";
import Login from "./pages/Login.jsx";
import NotFound from "./pages/NotFound.jsx";

// โหมด demo เปิดจากไฟล์เดียวโดยไม่มีเซิร์ฟเวอร์ จึงใช้ HashRouter; เว็บจริงใช้ URL ปกติ (/news/1)
const Router = import.meta.env.MODE === "demo" ? HashRouter : BrowserRouter;

createRoot(document.getElementById("root")).render(
  <Router>
    <AuthProvider>
      <ToastProvider>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<Home />} />
            <Route path="news" element={<NewsList />} />
            <Route path="news/:id" element={<NewsDetail />} />
            <Route path="activities" element={<AlbumList />} />
            <Route path="activity/:id" element={<AlbumDetail />} />
            <Route path="commanders" element={<Commanders />} />
            <Route path="documents" element={<Documents />} />
            <Route path="history" element={<History />} />
            <Route path="vision" element={<Vision />} />
            <Route path="schools" element={<Schools />} />
            <Route path="login" element={<Login />} />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </ToastProvider>
    </AuthProvider>
  </Router>
);
