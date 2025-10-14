import { useState, useEffect } from "react";
import {
    Box,
    Button,
    TextField,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    FormControlLabel,
    Radio,
    RadioGroup,
    Select,
    MenuItem,
    InputLabel,
    FormControl,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Paper,
    Pagination,
    IconButton,
    Typography,
} from "@mui/material";
import { Edit, Delete, Add } from "@mui/icons-material";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

interface Product {
    id: string;
    product_code: string;
    product_name: string;
    category_id: number;
    stock: number;
    price: number;
    discount: number;
    image: string;
    status: "ACTIVE" | "INACTIVE";
    description: string;
    created_at: string;
}

export default function ProductPage() {
    const navigate = useNavigate();
    const [products, setProducts] = useState<Product[]>([]);
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("Tất cả");
    const [sortBy, setSortBy] = useState<"product_name" | "created_at">("product_name");
    const [openAdd, setOpenAdd] = useState(false);
    const [openEdit, setOpenEdit] = useState(false);
    const [openDelete, setOpenDelete] = useState(false);
    const [deleteProductId, setDeleteProductId] = useState<string | null>(null);
    const [editData, setEditData] = useState<Product | null>(null);
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const itemsPerPage = 5;

    // Kiểm tra trạng thái xác thực
    useEffect(() => {
        const isAuthenticated = localStorage.getItem("isAuthenticated");
        if (isAuthenticated !== "true") {
            navigate("/login");
        }
    }, [navigate]);

    // Lấy danh sách sản phẩm từ db.json
    useEffect(() => {
        const fetchProducts = async () => {
            try {
                const response = await axios.get("http://localhost:3000/products");
                setProducts(response.data);
                setTotalPages(Math.ceil(response.data.length / itemsPerPage));
            } catch (err) {
                console.error("Lỗi khi lấy sản phẩm:", err);
                toast.error("Lỗi khi tải sản phẩm, vui lòng kiểm tra server JSON (db.json).");
            }
        };
        fetchProducts();
    }, []);

    // Lọc và sắp xếp sản phẩm
    const filteredAndSorted = products
        .filter((p) => {
            const matchSearch = p.product_name.toLowerCase().includes(search.toLowerCase());
            const matchStatus = statusFilter === "Tất cả" || p.status === statusFilter;
            return matchSearch && matchStatus;
        })
        .sort((a, b) => {
            if (sortBy === "product_name") {
                return a.product_name.localeCompare(b.product_name); // Sắp xếp theo thứ tự tăng dần
            } else {
                return new Date(a.created_at).getTime() - new Date(b.created_at).getTime(); // Sắp xếp theo thứ tự tăng dần
            }
        });

    const paginatedProducts = filteredAndSorted.slice(
        (page - 1) * itemsPerPage,
        page * itemsPerPage
    );

    // Thêm sản phẩm mới
    const handleAdd = async (newProduct: Product) => {
        try {
            // Kiểm tra trùng lặp trước khi thêm
            const codeCheck = await axios.get(`http://localhost:3000/products?product_code=${newProduct.product_code}`);
            if (codeCheck.data.length > 0) {
                toast.error("Mã sản phẩm đã tồn tại!");
                return false;
            }
            const nameCheck = await axios.get(`http://localhost:3000/products?product_name=${newProduct.product_name}`);
            if (nameCheck.data.length > 0) {
                toast.error("Tên sản phẩm đã tồn tại!");
                return false;
            }

            await axios.post("http://localhost:3000/products", {
                ...newProduct,
                created_at: new Date().toISOString(),
            });
            const response = await axios.get("http://localhost:3000/products");
            setProducts(response.data);
            setTotalPages(Math.ceil(response.data.length / itemsPerPage));
            toast.success("Thêm mới sản phẩm thành công!");
            return true;
        } catch (err) {
            console.error("Lỗi khi thêm sản phẩm:", err);
            toast.error("Lỗi khi thêm sản phẩm, vui lòng kiểm tra lại server JSON (db.json).");
            return false;
        }
    };

    // Cập nhật sản phẩm
    const handleEdit = async (updated: Product) => {
        try {
            // Kiểm tra trùng tên (trừ sản phẩm hiện tại)
            const nameCheck = await axios.get(`http://localhost:3000/products?product_name=${updated.product_name}`);
            if (nameCheck.data.length > 0 && nameCheck.data[0].id !== updated.id) {
                toast.error("Tên sản phẩm đã tồn tại!");
                return false;
            }

            await axios.put(`http://localhost:3000/products/${updated.id}`, updated);
            const response = await axios.get("http://localhost:3000/products");
            setProducts(response.data);
            toast.success("Cập nhật sản phẩm thành công!");
            return true;
        } catch (err) {
            console.error("Lỗi khi cập nhật sản phẩm:", err);
            toast.error("Lỗi khi cập nhật sản phẩm, vui lòng kiểm tra lại server JSON (db.json).");
            return false;
        }
    };

    // Khởi tạo xóa với xác nhận
    const initiateDelete = (id: string) => {
        if (products.length === 1) {
            toast.error("Không thể xóa sản phẩm này vì đây là sản phẩm duy nhất!");
            return;
        }
        setDeleteProductId(id);
        setOpenDelete(true);
    };

    // Xóa sản phẩm
    const handleDelete = async () => {
        if (!deleteProductId) return;

        try {
            await axios.delete(`http://localhost:3000/products/${deleteProductId}`);
            const response = await axios.get("http://localhost:3000/products");
            setProducts(response.data);
            setTotalPages(Math.ceil(response.data.length / itemsPerPage));
            toast.success("Xóa sản phẩm thành công!");
        } catch (err) {
            console.error("Lỗi khi xóa sản phẩm:", err);
            toast.error("Lỗi khi xóa sản phẩm, vui lòng kiểm tra lại server JSON (db.json).");
        } finally {
            setOpenDelete(false);
            setDeleteProductId(null);
        }
    };

    return (
        <Box className="p-6">
            <ToastContainer />
            {/* Tiêu đề và thanh công cụ */}
            <Box className="flex justify-between items-center mb-4">
                <Typography variant="h5" gutterBottom>
                    <b>Sản phẩm</b>
                </Typography>
                <Button
                    variant="contained"
                    startIcon={<Add />}
                    onClick={() => setOpenAdd(true)}
                >
                    Thêm mới sản phẩm
                </Button>
            </Box>

            <Box className="flex gap-3 mb-4 justify-end">
                <FormControl size="small">
                    <InputLabel>Trạng thái</InputLabel>
                    <Select
                        value={statusFilter}
                        label="Trạng thái"
                        onChange={(e) => setStatusFilter(e.target.value)}
                        sx={{ minWidth: 150 }}
                    >
                        <MenuItem value="Tất cả">Tất cả</MenuItem>
                        <MenuItem value="ACTIVE">Đang hoạt động</MenuItem>
                        <MenuItem value="INACTIVE">Ngừng hoạt động</MenuItem>
                    </Select>
                </FormControl>

                <FormControl size="small">
                    <InputLabel>Sắp xếp theo</InputLabel>
                    <Select
                        value={sortBy}
                        label="Sắp xếp theo"
                        onChange={(e) => setSortBy(e.target.value as "product_name" | "created_at")}
                        sx={{ minWidth: 150 }}
                    >
                        <MenuItem value="product_name">Tên sản phẩm</MenuItem>
                    </Select>
                </FormControl>

                <TextField
                    size="small"
                    placeholder="Tìm kiếm sản phẩm theo tên..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    sx={{ width: 250 }}
                />
            </Box>

            {/* Bảng sản phẩm */}
            <TableContainer component={Paper}>
                <Table>
                    <TableHead>
                        <TableRow>
                            <TableCell>Mã sản phẩm</TableCell>
                            <TableCell>Tên sản phẩm</TableCell>
                            <TableCell>Giá</TableCell>
                            <TableCell>Giảm giá</TableCell>
                            <TableCell>Trạng thái</TableCell>

                            <TableCell>Chức năng</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {paginatedProducts.map((prod) => (
                            <TableRow key={prod.id}>
                                <TableCell>{prod.product_code}</TableCell>
                                <TableCell>{prod.product_name}</TableCell>
                                <TableCell>{prod.price.toLocaleString()} đ</TableCell>
                                <TableCell>{prod.discount}%</TableCell>
                                <TableCell>
                                    <span
                                        className={
                                            prod.status === "ACTIVE"
                                                ? "text-green-600"
                                                : "text-red-600"
                                        }
                                    >
                                        ● {prod.status === "ACTIVE" ? "Đang hoạt động" : "Ngừng hoạt động"}
                                    </span>
                                </TableCell>

                                <TableCell>
                                    <IconButton
                                        color="primary"
                                        onClick={() => {
                                            setEditData(prod);
                                            setOpenEdit(true);
                                        }}
                                    >
                                        <Edit fontSize="small" />
                                    </IconButton>
                                    <IconButton
                                        color="error"
                                        onClick={() => initiateDelete(prod.id)}
                                    >
                                        <Delete fontSize="small" />
                                    </IconButton>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </TableContainer>

            {/* Phân trang */}
            <Box className="flex justify-center mt-4">
                <Pagination
                    count={totalPages}
                    page={page}
                    onChange={(e, value) => setPage(value)}
                    color="primary"
                    shape="rounded"
                    variant="outlined"
                />
            </Box>

            {/* Hộp thoại thêm sản phẩm */}
            <AddProductDialog
                open={openAdd}
                onClose={() => setOpenAdd(false)}
                onSubmit={handleAdd}
            />

            {/* Hộp thoại chỉnh sửa sản phẩm */}
            {editData && (
                <EditProductDialog
                    open={openEdit}
                    onClose={() => setOpenEdit(false)}
                    data={editData}
                    onSubmit={handleEdit}
                />
            )}

            {/* Hộp thoại xác nhận xóa */}
            <Dialog open={openDelete} onClose={() => setOpenDelete(false)}>
                <DialogTitle>Xác nhận xóa sản phẩm</DialogTitle>
                <DialogContent>
                    <Typography>Bạn có chắc chắn muốn xóa sản phẩm này?</Typography>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setOpenDelete(false)}>Hủy</Button>
                    <Button variant="contained" color="error" onClick={handleDelete}>
                        Xóa
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
}

// Hộp thoại thêm sản phẩm
function AddProductDialog({
    open,
    onClose,
    onSubmit,
}: {
    open: boolean;
    onClose: () => void;
    onSubmit: (p: Product) => Promise<boolean>; // Trả về true nếu thành công
}) {
    const [productCode, setProductCode] = useState("");
    const [productName, setProductName] = useState("");
    const [categoryId, setCategoryId] = useState(1);
    const [stock, setStock] = useState(0);
    const [price, setPrice] = useState(0);
    const [discount, setDiscount] = useState(0);
    const [image, setImage] = useState("");
    const [status, setStatus] = useState("ACTIVE");
    const [description, setDescription] = useState("");
    const [errors, setErrors] = useState({ productCode: "", productName: "" });

    const handleSubmit = async () => {
        let valid = true;
        const newErrors = { productCode: "", productName: "" };

        if (!productCode.trim()) {
            newErrors.productCode = "Mã sản phẩm không được để trống";
            valid = false;
        }
        if (!productName.trim()) {
            newErrors.productName = "Tên sản phẩm không được để trống";
            valid = false;
        }

        setErrors(newErrors);
        if (!valid) return;

        const newProduct = {
            id: "",
            product_code: productCode,
            product_name: productName,
            category_id: categoryId,
            stock,
            price,
            discount,
            image,
            status: status as Product["status"],
            description,
            created_at: ""
        }; // created_at được thêm trong handleAdd
        const success = await onSubmit(newProduct);
        if (success) {
            setProductCode("");
            setProductName("");
            setCategoryId(1);
            setStock(0);
            setPrice(0);
            setDiscount(0);
            setImage("");
            setStatus("ACTIVE");
            setDescription("");
            setErrors({ productCode: "", productName: "" });
            onClose();
        }
    };

    return (
        <Dialog open={open} onClose={onClose}>
            <DialogTitle>Thêm mới sản phẩm</DialogTitle>
            <DialogContent>
                <TextField
                    label="Mã sản phẩm"
                    fullWidth
                    margin="dense"
                    value={productCode}
                    onChange={(e) => setProductCode(e.target.value)}
                    error={!!errors.productCode}
                    helperText={errors.productCode}
                />
                <TextField
                    label="Tên sản phẩm"
                    fullWidth
                    margin="dense"
                    value={productName}
                    onChange={(e) => setProductName(e.target.value)}
                    error={!!errors.productName}
                    helperText={errors.productName}
                />
                <FormControl fullWidth margin="dense">
                    <InputLabel>Danh mục</InputLabel>
                    <Select
                        value={categoryId}
                        label="Danh mục"
                        onChange={(e) => setCategoryId(Number(e.target.value))}
                    >
                        <MenuItem value={1}>Điện thoại</MenuItem>
                        <MenuItem value={2}>Cà chua</MenuItem>
                    </Select>
                </FormControl>
                <TextField
                    label="Số lượng"
                    type="number"
                    fullWidth
                    margin="dense"
                    value={stock}
                    onChange={(e) => setStock(Number(e.target.value))}
                />
                <TextField
                    label="Giá"
                    type="number"
                    fullWidth
                    margin="dense"
                    value={price}
                    onChange={(e) => setPrice(Number(e.target.value))}
                />
                <TextField
                    label="Giảm giá (%)"
                    type="number"
                    fullWidth
                    margin="dense"
                    value={discount}
                    onChange={(e) => setDiscount(Number(e.target.value))}
                />
                <TextField
                    label="Link hình ảnh"
                    fullWidth
                    margin="dense"
                    value={image}
                    onChange={(e) => setImage(e.target.value)}
                />
                <RadioGroup
                    row
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                >
                    <FormControlLabel
                        value="ACTIVE"
                        control={<Radio />}
                        label="Đang hoạt động"
                    />
                    <FormControlLabel
                        value="INACTIVE"
                        control={<Radio />}
                        label="Ngừng hoạt động"
                    />
                </RadioGroup>
                <TextField
                    label="Mô tả"
                    fullWidth
                    margin="dense"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    multiline
                    rows={4}
                />
            </DialogContent>
            <DialogActions>
                <Button onClick={onClose}>Hủy</Button>
                <Button variant="contained" onClick={handleSubmit}>
                    Thêm
                </Button>
            </DialogActions>
        </Dialog>
    );
}

// Hộp thoại chỉnh sửa sản phẩm
function EditProductDialog({
    open,
    onClose,
    data,
    onSubmit,
}: {
    open: boolean;
    onClose: () => void;
    data: Product;
    onSubmit: (p: Product) => Promise<boolean>; // Trả về true nếu thành công
}) {
    const [productName, setProductName] = useState(data.product_name);
    const [categoryId, setCategoryId] = useState(data.category_id);
    const [stock, setStock] = useState(data.stock);
    const [price, setPrice] = useState(data.price);
    const [discount, setDiscount] = useState(data.discount);
    const [image, setImage] = useState(data.image);
    const [status, setStatus] = useState(data.status);
    const [description, setDescription] = useState(data.description);
    const [errors, setErrors] = useState({ productName: "" });

    const handleSubmit = async () => {
        let valid = true;
        const newErrors = { productName: "" };

        if (!productName.trim()) {
            newErrors.productName = "Tên sản phẩm không được để trống";
            valid = false;
        }

        setErrors(newErrors);
        if (!valid) return;

        const updated = {
            ...data,
            product_name: productName,
            category_id: categoryId,
            stock,
            price,
            discount,
            image,
            status: status as Product["status"],
            description
        };
        const success = await onSubmit(updated);
        if (success) onClose();
    };

    return (
        <Dialog open={open} onClose={onClose}>
            <DialogTitle>Cập nhật sản phẩm</DialogTitle>
            <DialogContent>
                <TextField
                    label="Mã sản phẩm"
                    fullWidth
                    margin="dense"
                    value={data.product_code}
                    disabled
                />
                <TextField
                    label="Tên sản phẩm"
                    fullWidth
                    margin="dense"
                    value={productName}
                    onChange={(e) => setProductName(e.target.value)}
                    error={!!errors.productName}
                    helperText={errors.productName}
                />
                <FormControl fullWidth margin="dense">
                    <InputLabel>Danh mục</InputLabel>
                    <Select
                        value={categoryId}
                        label="Danh mục"
                        onChange={(e) => setCategoryId(Number(e.target.value))}
                    >
                        <MenuItem value={1}>Điện thoại</MenuItem>
                        <MenuItem value={2}>Cà chua</MenuItem>
                    </Select>
                </FormControl>
                <TextField
                    label="Số lượng"
                    type="number"
                    fullWidth
                    margin="dense"
                    value={stock}
                    onChange={(e) => setStock(Number(e.target.value))}
                />
                <TextField
                    label="Giá"
                    type="number"
                    fullWidth
                    margin="dense"
                    value={price}
                    onChange={(e) => setPrice(Number(e.target.value))}
                />
                <TextField
                    label="Giảm giá (%)"
                    type="number"
                    fullWidth
                    margin="dense"
                    value={discount}
                    onChange={(e) => setDiscount(Number(e.target.value))}
                />
                <TextField
                    label="Link hình ảnh"
                    fullWidth
                    margin="dense"
                    value={image}
                    onChange={(e) => setImage(e.target.value)}
                />
                <RadioGroup
                    row
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                >
                    <FormControlLabel
                        value="ACTIVE"
                        control={<Radio />}
                        label="Đang hoạt động"
                    />
                    <FormControlLabel
                        value="INACTIVE"
                        control={<Radio />}
                        label="Ngừng hoạt động"
                    />
                </RadioGroup>
                <TextField
                    label="Mô tả"
                    fullWidth
                    margin="dense"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    multiline
                    rows={4}
                />
            </DialogContent>
            <DialogActions>
                <Button onClick={onClose}>Hủy</Button>
                <Button variant="contained" onClick={handleSubmit}>
                    Lưu
                </Button>
            </DialogActions>
        </Dialog>
    );
}