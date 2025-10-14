import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
    Home,
    Logout,
    Whatshot,
} from "@mui/icons-material";
import FolderCopyIcon from '@mui/icons-material/FolderCopy';
import FolderOpenIcon from '@mui/icons-material/FolderOpen';
import Avatar from "@mui/material/Avatar";
import NotificationsIcon from '@mui/icons-material/Notifications';
import avatar from "../assets/Ellipse 6.png";
import CategoryPage from "./CategoryPage";
import ProductPage from "./ProductPage"; // Thêm import ProductPage
import Typography from "@mui/material/Typography";

export default function DashboardLayout() {
    const navigate = useNavigate();
    const [active, setActive] = useState("Danh mục");
    const [showLogout, setShowLogout] = useState(false);

    // Kiểm tra trạng thái xác thực
    useEffect(() => {
        const isAuthenticated = localStorage.getItem("isAuthenticated");
        if (isAuthenticated !== "true") {
            navigate("/login");
        }
    }, [navigate]);

    const menuItems = [
        { label: "Thống kê", icon: <Home fontSize="small" /> },
        { label: "Danh mục", icon: <FolderCopyIcon fontSize="small" /> },
        { label: "Sản phẩm", icon: <FolderOpenIcon fontSize="small" /> },
    ];

    const handleLogout = () => {
        if (window.confirm("Bạn có chắc chắn muốn đăng xuất?")) {
            localStorage.removeItem("isAuthenticated");
            navigate("/login");
        }
    };

    const toggleLogout = () => {
        setShowLogout(!showLogout);
    };

    return (
        <div className="flex bg-gray-100">
            {/* Sidebar */}
            <aside className="w-56 bg-white border-r flex flex-col border-gray-300">
                <div className="flex items-center gap-2 px-4 py-3 font-bold text-red-500">
                    <Whatshot fontSize="small" /> Ecommerce
                </div>
                <nav className="flex flex-col gap-1 mt-2">
                    {menuItems.map((item) => (
                        <button
                            key={item.label}
                            onClick={() => setActive(item.label)}
                            className={`flex items-center gap-2 px-4 py-2 text-sm text-left rounded-md ${active === item.label
                                ? "bg-blue-50 text-blue-600 font-medium"
                                : "text-gray-700 hover:bg-gray-100"
                                }`}
                        >
                            {item.icon}
                            {item.label}
                        </button>
                    ))}
                </nav>
            </aside>

            {/* Main content */}
            <div className="flex-1 flex flex-col">
                {/* Header */}
                <header className="flex items-center justify-end px-4 py-2 border-b bg-white border-gray-300 relative">
                    <NotificationsIcon className="text-gray-600" />
                    <Avatar
                        alt="User Avatar"
                        src={avatar}
                        sx={{ width: 32, height: 32, marginLeft: 1.5, cursor: "pointer" }}
                        onClick={toggleLogout}
                    />
                    {showLogout && (
                        <button
                            className="flex items-center gap-1 px-3 py-1 text-sm text-gray-600 border rounded-md hover:bg-gray-50 absolute top-12 right-4"
                            onClick={handleLogout}
                        >
                            <Logout fontSize="small" /> Đăng xuất
                        </button>
                    )}
                </header>

                {/* Content */}
                <main className="p-6">
                    {active === "Danh mục" ? (
                        <CategoryPage />
                    ) : active === "Sản phẩm" ? (
                        <ProductPage /> // Hiển thị ProductPage khi active là "Sản phẩm"
                    ) : (
                        <Typography variant="h5" gutterBottom>
                            <b>{active}</b>
                            <p>Đang phát triển</p>
                        </Typography>
                    )}
                </main>
            </div>
        </div>
    );
}