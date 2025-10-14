import { useEffect, useState } from "react";
import {
    AppBar,
    Toolbar,
    IconButton,
    Badge,
    Button,
    Card,
    CardMedia,
    CardContent,
    Typography,
} from "@mui/material";
import {
    Search,
    FavoriteBorder,
    Favorite,
    ShoppingCart,
    // ArrowBackIos,
    // ArrowForwardIos,
} from "@mui/icons-material";
import PermIdentityIcon from '@mui/icons-material/PermIdentity';
import ArrowBackIosIcon from '@mui/icons-material/ArrowBackIos';
import ArrowForwardIosIcon from '@mui/icons-material/ArrowForwardIos';

import vector1 from "../assets/Logo Vector.png"
import vector2 from "../assets/Logo.png"
import subnav from "../assets/Subnav.png"
import banner1 from "../assets/Banner.png"
import banner2 from "../assets/Banner 2.png"
import iphone14 from "../assets/Iphone 14 pro 1.png"
import camera from "../assets/camera.png"
import watch from "../assets/apple watch.png"
import earphone from "../assets/earphone.png"
import socialIcon from "../assets/Social Icons.png"
import { useNavigate } from "react-router-dom";

type Product = {
    id: number;
    title: string;
    price: number;
    img: string;
    liked?: boolean;
};

export default function Home() {
    const banners = [
        { id: 1, img: banner1 },
        { id: 2, img: banner2 },
        // { id: 3, img: banner1 },
    ];

    const navigate = useNavigate();

    const [current, setCurrent] = useState(0);
    useEffect(() => {
        const t = setInterval(() => setCurrent((c) => (c + 1) % banners.length), 4000);
        return () => clearInterval(t);
    }, [banners.length]);

    const categories = [
        "Điện thoại",
        "Laptop",
        "Đồng hồ",
        "Tai nghe",
        "Cameras",
        "Gaming",
    ];

    const [products, setProducts] = useState<Product[]>([
        { id: 1, title: "iPhone 14 Pro Max 128GB", price: 900, img: iphone14 },
        { id: 2, title: "Apple Watch Series 9", price: 399, img: camera },
        { id: 3, title: "AirPods Max Silver", price: 549, img: watch },
        { id: 4, title: "Samsung Galaxy Watch6", price: 369, img: earphone },
        { id: 5, title: "Samsung Galaxy Watch6", price: 369, img: earphone },
        { id: 6, title: "Apple Watch Series 9", price: 399, img: camera },
        { id: 7, title: "AirPods Max Silver", price: 549, img: watch },
        { id: 8, title: "iPhone 14 Pro Max 128GB", price: 900, img: iphone14 },
    ]);

    const toggleLike = (id: number) =>
        setProducts((prev) => prev.map((p) => (p.id === id ? { ...p, liked: !p.liked } : p)));

    // Kiểm tra trạng thái đăng nhập trước khi chuyển đến trang login
    const handleLoginClick = () => {
        const isAuthenticated = localStorage.getItem("isAuthenticated");
        if (isAuthenticated === "true") {
            if (window.confirm("Bạn đã đăng nhập. Bạn có muốn đăng xuất và quay lại trang đăng nhập không?")) {
                localStorage.removeItem("isAuthenticated");
                navigate("/login");
            }
        } else {
            navigate("/login");
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 text-gray-800">
            {/* === NAVBAR === */}
            <AppBar position="sticky" color="transparent" elevation={0}>
                <Toolbar className="bg-white border-b border-gray-200 flex justify-evenly">
                    <div className="flex items-center gap-2">
                        <img src={vector1} alt="" />
                        <div className="flex items-start bg-gray-100 px-3 py-1 w-3xs">
                            <Search fontSize="small" className="text-gray-500" />
                            <input
                                placeholder="Tìm kiếm sản phẩm..."
                                className="bg-transparent outline-none px-2 w-full text-sm"
                            />
                        </div>
                    </div>

                    <div>
                        <Button style={{ color: "black" }}><b>Trang chủ</b></Button>
                        <Button disabled><b>Giới thiệu</b></Button>
                        <Button disabled><b>Liên hệ</b></Button>
                    </div>

                    <div className="flex items-center gap-2">
                        <IconButton>
                            <Badge color="error">
                                <FavoriteBorder />
                            </Badge>
                        </IconButton>
                        <IconButton>
                            <Badge color="error">
                                <ShoppingCart />
                            </Badge>
                        </IconButton>
                        <IconButton onClick={handleLoginClick}> {/* Sử dụng hàm handleLoginClick */}
                            <Badge color="error">
                                <PermIdentityIcon />
                            </Badge>
                        </IconButton>
                    </div>
                </Toolbar>
            </AppBar>

            <img src={subnav} alt="" className="w-[100%]" />

            {/* === BANNER === */}
            <div className="relative bg-black text-white overflow-hidden">
                <div className="flex items-center justify-between ">
                    <img
                        src={banners[current].img}
                        alt="banner"
                        className=" w-[100%] hidden md:block"
                    />
                </div>

                {/* <IconButton
                    onClick={() => setCurrent((c) => (c - 1 + banners.length) % banners.length)}
                    className="absolute left-3 top-1/2 -translate-y-1/2 bg-white/10 hover:bg-white/20 text-white"
                >
                    <ArrowBackIos fontSize="small" />
                </IconButton>
                <IconButton
                    onClick={() => setCurrent((c) => (c + 1) % banners.length)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 bg-white/10 hover:bg-white/20 text-white"
                >
                    <ArrowForwardIos fontSize="small" />
                </IconButton> */}
            </div>

            {/* === CATEGORIES === */}
            <div className="container mx-auto py-10">
                <div className="flex justify-between">
                    <h2 className="text-xl font-semibold mb-4">Danh mục sản phẩm</h2>
                    <h2><ArrowBackIosIcon /><ArrowForwardIosIcon /></h2>
                </div>
                <div className="flex gap-3 overflow-x-auto pb-2 justify-between">
                    {categories.map((c) => (
                        <button
                            key={c}
                            className="bg-gray-300 px-4 py-2 rounded-lg shadow-sm hover:bg-gray-100 transition text-sm w-[160px] h-[128px]"
                        >
                            {c}
                        </button>
                    ))}
                </div>
            </div>

            {/* === PRODUCTS === */}
            <div className="container mx-auto pb-10">
                <div className="flex justify-between items-center mb-4">
                    <div>
                        <Button style={{ color: "black" }}><u><b>New Arrival</b></u></Button>
                        <Button disabled><b>Bestseller</b></Button>
                        <Button disabled><b>Featured Products</b></Button>
                    </div>

                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                    {products.map((p) => (
                        <Card key={p.id} className="rounded-xl overflow-hidden relative">
                            <IconButton
                                onClick={() => toggleLike(p.id)}
                                className="absolute bg-white/70"
                            >
                                {p.liked ? <Favorite color="error" /> : <FavoriteBorder />}
                            </IconButton>
                            <CardMedia
                                component="img"
                                image={p.img}
                                alt={p.title}
                                className="h-70 object-contain bg-white p-3"
                            />
                            <CardContent>
                                <Typography className="text-sm min-h-[40px] text-center">{p.title}</Typography>
                                <Typography className="font-semibold mt-1 text-center">${p.price}</Typography>
                            </CardContent>
                            <div className="flex justify-center">
                                <Button variant="contained" style={{ backgroundColor: "black" }} className="w-[193px] h-[48px]">Mua ngay</Button>
                            </div>
                        </Card>
                    ))}
                </div>
            </div>

            {/* === DISCOUNT === */}
            <div className="bg-gray-100 py-12">
                <div className="container mx-auto">
                    <h2 className="text-xl font-semibold mb-6">Sản phẩm giảm giá</h2>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                        {products.map((p) => (
                            <Card key={p.id} className="rounded-xl overflow-hidden relative">
                                <IconButton
                                    onClick={() => toggleLike(p.id)}
                                    className="absolute bg-white/70"
                                >
                                    {p.liked ? <Favorite color="error" /> : <FavoriteBorder />}
                                </IconButton>
                                <CardMedia
                                    component="img"
                                    image={p.img}
                                    alt={p.title}
                                    className="h-70 object-contain bg-white p-3"
                                />
                                <CardContent>
                                    <Typography className="text-sm min-h-[40px] text-center">{p.title}</Typography>
                                    <Typography className="font-semibold mt-1 text-center">${p.price}</Typography>
                                </CardContent>
                                <div className="flex justify-center">
                                    <Button variant="contained" style={{ backgroundColor: "black" }} className="w-[193px] h-[48px]">Mua ngay</Button>
                                </div>
                            </Card>
                        ))}
                    </div>
                </div>
            </div>

            {/* === FOOTER === */}
            <footer className="bg-black text-gray-400 ">
                <div>
                    <img src={banner2} alt="" className="w-[100%]" />
                </div>
                <div className="container mx-auto grid md:grid-cols-3 gap-6 text-sm mt-8">
                    <div>
                        <img src={vector2} alt="" />
                        <p>Chúng tôi cung cấp các sản phẩm công nghệ, giúp khách hàng thỏa sức trải nghiệm các dịch vụ, tiện ích nhanh chóng và hiệu quả.</p>
                    </div>
                    <div>
                        <h4 className="text-white font-semibold mb-2">Dịch vụ</h4>
                        <ul className="space-y-1">
                            <li>Chương trình khuyến mãi</li>
                            <li>Gift cards</li>
                            <li>Tín dụng và thanh toán</li>
                            <li>Dịch vụ hợp đồng</li>
                            <li>Ví tiền điện tử</li>
                            <li>Thanh toán</li>
                        </ul>
                    </div>
                    <div>
                        <h4 className="text-white font-semibold mb-2">Hỗ trợ người mua</h4>
                        <ul className="space-y-1">
                            <li>Tìm kiếm đơn đặt hàng</li>
                            <li>Điều khoản giao hàng</li>
                            <li>Trao đổi và trả hàng</li>
                            <li>Chinh sách bảo hành</li>
                            <li>Câu hỏi thường gặp</li>
                            <li>Chính sách và điều khoản</li>
                        </ul>
                    </div>
                    <img src={socialIcon} alt="" />
                </div>

                <p className="text-center text-gray-500 mt-8 text-xs">
                    © 2025 Cyber. All rights reserved.
                </p>
            </footer>
        </div>
    );
}