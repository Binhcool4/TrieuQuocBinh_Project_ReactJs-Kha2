import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

const LoginForm = () => {
    const navigate = useNavigate();
    const [form, setForm] = useState({
        email: "",
        password: "",
        remember: false,
    });
    const [errors, setErrors] = useState({
        email: "",
        password: "",
        credentials: "",
    });

    // Check if already logged in
    useEffect(() => {
        const isAuthenticated = localStorage.getItem("isAuthenticated");
        if (isAuthenticated === "true") {
            navigate("/dashboard");
        }
    }, [navigate]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value, type, checked } = e.target;
        setForm({ ...form, [name]: type === "checkbox" ? checked : value });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        let valid = true;
        const newErrors = { email: "", password: "", credentials: "" };

        // Validate inputs
        if (!form.email.trim()) {
            newErrors.email = "Email không được để trống";
            valid = false;
        }
        if (!form.password.trim()) {
            newErrors.password = "Mật khẩu không được để trống";
            valid = false;
        }

        setErrors(newErrors);
        if (!valid) return;

        try {
            // Check credentials against db.json
            const response = await axios.get(`http://localhost:3000/users?email=${form.email}`);
            const user = response.data[0];

            if (!user || user.password !== form.password) {
                setErrors({ ...newErrors, credentials: "Email hoặc mật khẩu không đúng" });
                return;
            }

            // Successful login
            localStorage.setItem("isAuthenticated", "true");
            alert("Đăng nhập thành công!");
            navigate("/dashboard");
        } catch (err) {
            alert("Lỗi khi đăng nhập, vui lòng kiểm tra lại server JSON (db.json).");
            console.error(err);
        }
    };

    return (
        <div
            className="login-container"
            style={{
                maxWidth: 500,
                margin: "40px auto",
                background: "#fff",
                borderRadius: 12,
                padding: 32,
                fontFamily: "Arial, sans-serif",
            }}
        >
            <div style={{ marginBottom: "20px" }}>
                <h2
                    className="text-4xl"
                    style={{
                        fontWeight: 700,
                        marginBottom: 28,
                    }}
                >
                    Đăng nhập
                </h2>
                <p>Đăng nhập tài khoản để sử dụng hệ thống quản lý.</p>
            </div>
            <form onSubmit={handleSubmit}>
                <div style={{ marginBottom: 18 }}>
                    <label
                        style={{ fontWeight: 500, display: "block", marginBottom: 8 }}
                    >
                        Email
                    </label>
                    <input
                        type="email"
                        name="email"
                        value={form.email}
                        onChange={handleChange}
                        style={{
                            width: "98%",
                            padding: "10px 15px",
                            borderRadius: 8,
                            border: "1px solid #e5e7eb",
                            fontSize: 16,
                            outline: "none",
                            background: "#f9fafb",
                        }}
                    />
                    {errors.email && <p style={{ color: "red", fontSize: 14 }}>{errors.email}</p>}
                </div>
                <div style={{ marginBottom: 18 }}>
                    <label
                        style={{ fontWeight: 500, display: "block", marginBottom: 8 }}
                    >
                        Mật khẩu
                    </label>
                    <input
                        type="password"
                        name="password"
                        value={form.password}
                        onChange={handleChange}
                        style={{
                            width: "98%",
                            padding: "10px 14px",
                            borderRadius: 8,
                            border: "1px solid #e5e7eb",
                            fontSize: 16,
                            outline: "none",
                            background: "#f9fafb",
                        }}
                    />
                    {errors.password && <p style={{ color: "red", fontSize: 14 }}>{errors.password}</p>}
                    {errors.credentials && <p style={{ color: "red", fontSize: 14 }}>{errors.credentials}</p>}
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "20px" }}>
                    <div>
                        <label style={{ display: "flex", alignItems: "center", gap: 8 }}>
                            <input
                                type="checkbox"
                                name="remember"
                                checked={form.remember}
                                onChange={handleChange}
                            />
                            Nhớ tài khoản
                        </label>
                    </div>
                    <span
                        style={{ color: "#2563eb", cursor: "pointer" }}
                        onClick={() => alert("Chức năng quên mật khẩu chưa được triển khai.")}
                    >
                        Quên mật khẩu?
                    </span>
                </div>
                <button
                    type="submit"
                    style={{
                        width: "100%",
                        background: "#2563eb",
                        color: "#fff",
                        fontWeight: 500,
                        fontSize: 18,
                        border: "none",
                        borderRadius: 8,
                        padding: "10px 0",
                        marginBottom: 18,
                        cursor: "pointer",
                        transition: "background 0.2s",
                    }}
                >
                    Đăng nhập
                </button>
            </form>
            <div style={{ textAlign: "center", color: "#6b7280", fontSize: 15 }}>
                Bạn chưa có tài khoản?{" "}
                <span
                    style={{
                        color: "#2563eb",
                        fontWeight: 500,
                        textDecoration: "none",
                        cursor: "pointer",
                    }}
                    onClick={() => navigate("/register")}
                >
                    Đăng ký
                </span>
            </div>
        </div>
    );
};

export default LoginForm;