import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

const RegisterForm = () => {
    const navigate = useNavigate();

    const [form, setForm] = useState({
        firstName: "",
        lastName: "",
        email: "",
        password: "",
        confirmPassword: "",
        agree: false,
    });

    const [errors, setErrors] = useState({
        firstName: "",
        lastName: "",
        email: "",
        password: "",
        confirmPassword: "",
        agree: "",
    });

    const validateEmail = (email: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value, type, checked } = e.target;
        setForm({ ...form, [name]: type === "checkbox" ? checked : value });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        let valid = true;
        const newErrors = { ...errors, firstName: "", lastName: "", email: "", password: "", confirmPassword: "", agree: "" };

        // Validate inputs
        if (!form.firstName.trim() || !form.lastName.trim()) {
            newErrors.firstName = "Họ và tên không được để trống";
            valid = false;
        }
        if (!form.email.trim()) {
            newErrors.email = "Email không được để trống";
            valid = false;
        } else if (!validateEmail(form.email)) {
            newErrors.email = "Email phải đúng định dạng";
            valid = false;
        }
        if (!form.password.trim()) {
            newErrors.password = "Mật khẩu không được để trống";
            valid = false;
        } else if (form.password.length < 8) {
            newErrors.password = "Mật khẩu tối thiểu 8 ký tự";
            valid = false;
        }
        if (!form.confirmPassword.trim()) {
            newErrors.confirmPassword = "Mật khẩu xác nhận không được để trống";
            valid = false;
        } else if (form.password !== form.confirmPassword) {
            newErrors.confirmPassword = "Mật khẩu không trùng khớp";
            valid = false;
        }
        if (!form.agree) {
            newErrors.agree = "Vui lòng xác nhận đăng ký";
            valid = false;
        }

        setErrors(newErrors);
        if (!valid) return;

        try {
            // Check for duplicate email
            const checkEmail = await axios.get(`http://localhost:3000/users?email=${form.email}`);
            if (checkEmail.data.length > 0) {
                alert("Email này đã được đăng ký!");
                return;
            }

            // Fetch all users to determine the next ID
            const response = await axios.get("http://localhost:3000/users");
            const users = response.data;
            const nextId = users.length > 0 ? Math.max(...users.map((user: any) => user.id)) + 1 : 1;

            // Save new user to db.json
            const newUser = {
                id: nextId,
                firstName: form.firstName,
                lastName: form.lastName,
                email: form.email,
                password: form.password,
            };

            await axios.post("http://localhost:3000/users", newUser);

            alert("🎉 Đăng ký thành công! Hệ thống sẽ chuyển hướng đến trang đăng nhập.");
            navigate("/login");
        } catch (err) {
            alert("Lỗi khi đăng ký, vui lòng kiểm tra lại server JSON (db.json).");
            console.error(err);
        }
    };

    return (
        <div
            className="register-container"
            style={{
                maxWidth: 700,
                margin: "40px auto",
                background: "#fff",
                borderRadius: 12,
                padding: 32,
                fontFamily: "Arial, sans-serif",
            }}
        >
            <h1 style={{ textAlign: "center", fontWeight: 700, marginBottom: 10 }} className="text-4xl">Đăng ký tài khoản</h1>
            <p style={{ textAlign: "center", marginBottom: 30 }}>Đăng ký tài khoản để sử dụng dịch vụ</p>

            <form onSubmit={handleSubmit}>
                <div style={{ display: "flex", gap: "10px", marginBottom: "20px" }}>
                    <div style={{ flex: 1 }}>
                        <label>Họ và tên đệm</label>
                        <input
                            type="text"
                            name="firstName"
                            value={form.firstName}
                            onChange={handleChange}
                            style={{
                                width: "100%",
                                padding: "10px 14px",
                                borderRadius: 8,
                                border: "1px solid #e5e7eb",
                                background: "#f9fafb",
                            }}
                        />
                        {errors.firstName && <p style={{ color: "red", fontSize: 14 }}>{errors.firstName}</p>}
                    </div>
                    <div style={{ flex: 1 }}>
                        <label>Tên</label>
                        <input
                            type="text"
                            name="lastName"
                            value={form.lastName}
                            onChange={handleChange}
                            style={{
                                width: "100%",
                                padding: "10px 14px",
                                borderRadius: 8,
                                border: "1px solid #e5e7eb",
                                background: "#f9fafb",
                            }}
                        />
                        {errors.lastName && <p style={{ color: "red", fontSize: 14 }}>{errors.lastName}</p>}
                    </div>
                </div>

                <div style={{ marginBottom: 18 }}>
                    <label>Email</label>
                    <input
                        type="email"
                        name="email"
                        value={form.email}
                        onChange={handleChange}
                        placeholder="you@company.com"
                        style={{
                            width: "100%",
                            padding: "10px 14px",
                            borderRadius: 8,
                            border: "1px solid #e5e7eb",
                            background: "#f9fafb",
                        }}
                    />
                    {errors.email && <p style={{ color: "red" }}>{errors.email}</p>}
                </div>

                <div style={{ marginBottom: 18 }}>
                    <label>Mật khẩu</label>
                    <input
                        type="password"
                        name="password"
                        value={form.password}
                        onChange={handleChange}
                        style={{
                            width: "100%",
                            padding: "10px 14px",
                            borderRadius: 8,
                            border: "1px solid #e5e7eb",
                            background: "#f9fafb",
                        }}
                    />
                    {errors.password && <p style={{ color: "red" }}>{errors.password}</p>}
                </div>

                <div style={{ marginBottom: 18 }}>
                    <label>Xác nhận mật khẩu</label>
                    <input
                        type="password"
                        name="confirmPassword"
                        value={form.confirmPassword}
                        onChange={handleChange}
                        style={{
                            width: "100%",
                            padding: "10px 14px",
                            borderRadius: 8,
                            border: "1px solid #e5e7eb",
                            background: "#f9fafb",
                        }}
                    />
                    {errors.confirmPassword && <p style={{ color: "red" }}>{errors.confirmPassword}</p>}
                </div>

                <div style={{ marginBottom: "20px" }}>
                    <label style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <input type="checkbox" name="agree" checked={form.agree} onChange={handleChange} />
                        Tôi đồng ý với{" "}
                        <span style={{ color: "#2563eb" }}>chính sách & điều khoản</span>
                    </label>
                    {errors.agree && <p style={{ color: "red" }}>{errors.agree}</p>}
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
                    }}
                >
                    Đăng ký
                </button>
            </form>

            <div style={{ textAlign: "center", color: "#6b7280", fontSize: 15 }}>
                Bạn đã có tài khoản?{" "}
                <span
                    style={{
                        color: "#2563eb",
                        fontWeight: 500,
                        cursor: "pointer",
                    }}
                    onClick={() => navigate("/login")}
                >
                    Đăng nhập
                </span>
            </div>
        </div>
    );
};

export default RegisterForm;