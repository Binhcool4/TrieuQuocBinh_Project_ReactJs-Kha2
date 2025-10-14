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

interface Category {
    id: string;
    name: string;
    status: "Đang hoạt động" | "Ngừng hoạt động";
    createdAt: string;
}

export default function CategoryPage() {
    const navigate = useNavigate();
    const [categories, setCategories] = useState<Category[]>([]);
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("Tất cả");
    const [sortBy, setSortBy] = useState<"name" | "createdAt">("name");
    const [openAdd, setOpenAdd] = useState(false);
    const [openEdit, setOpenEdit] = useState(false);
    const [openDelete, setOpenDelete] = useState(false);
    const [deleteCategoryId, setDeleteCategoryId] = useState<string | null>(null);
    const [editData, setEditData] = useState<Category | null>(null);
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

    // Lấy danh sách danh mục từ db.json
    useEffect(() => {
        const fetchCategories = async () => {
            try {
                const response = await axios.get("http://localhost:3000/categories");
                setCategories(response.data);
                setTotalPages(Math.ceil(response.data.length / itemsPerPage));
            } catch (err) {
                console.error("Lỗi khi lấy danh mục:", err);
                toast.error("Lỗi khi tải danh mục, vui lòng kiểm tra server JSON (db.json).");
            }
        };
        fetchCategories();
    }, []);

    // Lọc và sắp xếp danh mục
    const filteredAndSorted = categories
        .filter((c) => {
            const matchSearch = c.name.toLowerCase().includes(search.toLowerCase());
            const matchStatus = statusFilter === "Tất cả" || c.status === statusFilter;
            return matchSearch && matchStatus;
        })
        .sort((a, b) => {
            if (sortBy === "name") {
                return a.name.localeCompare(b.name); // Sắp xếp theo thứ tự tăng dần
            } else {
                return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(); // Sắp xếp theo thứ tự tăng dần
            }
        });
    //Đảo ngược phân trang
    //         const paginatedCategories = filteredAndSorted
    //   .slice((page - 1) * itemsPerPage, page * itemsPerPage)
    //   .reverse();
    const paginatedCategories = filteredAndSorted.slice(
        (page - 1) * itemsPerPage,
        page * itemsPerPage
    );

    // Thêm danh mục mới
    const handleAdd = async (newCat: Category) => {
        try {
            // Kiểm tra trùng lặp trước khi thêm
            const idCheck = await axios.get(`http://localhost:3000/categories?id=${newCat.id}`);
            if (idCheck.data.length > 0) {
                toast.error("Mã danh mục đã tồn tại!");
                return false;
            }
            const nameCheck = await axios.get(`http://localhost:3000/categories?name=${newCat.name}`);
            if (nameCheck.data.length > 0) {
                toast.error("Tên danh mục đã tồn tại!");
                return false;
            }

            await axios.post("http://localhost:3000/categories", {
                ...newCat,
                createdAt: new Date().toISOString(),
            });
            const response = await axios.get("http://localhost:3000/categories");
            setCategories(response.data);
            setTotalPages(Math.ceil(response.data.length / itemsPerPage));
            toast.success("Thêm mới danh mục thành công!");
            return true;
        } catch (err) {
            console.error("Lỗi khi thêm danh mục:", err);
            toast.error("Lỗi khi thêm danh mục, vui lòng kiểm tra lại server JSON (db.json).");
            return false;
        }
    };

    // Cập nhật danh mục
    const handleEdit = async (updated: Category) => {
        try {
            // Kiểm tra trùng tên (trừ danh mục hiện tại)
            const nameCheck = await axios.get(`http://localhost:3000/categories?name=${updated.name}`);
            if (nameCheck.data.length > 0 && nameCheck.data[0].id !== updated.id) {
                toast.error("Tên danh mục đã tồn tại!");
                return false;
            }

            await axios.put(`http://localhost:3000/categories/${updated.id}`, updated);
            const response = await axios.get("http://localhost:3000/categories");
            setCategories(response.data);
            toast.success("Cập nhật danh mục thành công!");
            return true;
        } catch (err) {
            console.error("Lỗi khi cập nhật danh mục:", err);
            toast.error("Lỗi khi cập nhật danh mục, vui lòng kiểm tra lại server JSON (db.json).");
            return false;
        }
    };

    // Khởi tạo xóa với xác nhận
    const initiateDelete = (id: string) => {
        if (categories.length === 1) {
            toast.error("Không thể xóa danh mục này vì đây là danh mục duy nhất!");
            return;
        }
        setDeleteCategoryId(id);
        setOpenDelete(true);
    };

    // Xóa danh mục
    const handleDelete = async () => {
        if (!deleteCategoryId) return;

        try {
            await axios.delete(`http://localhost:3000/categories/${deleteCategoryId}`);
            const response = await axios.get("http://localhost:3000/categories");
            setCategories(response.data);
            setTotalPages(Math.ceil(response.data.length / itemsPerPage));
            toast.success("Xóa danh mục thành công!");
        } catch (err) {
            console.error("Lỗi khi xóa danh mục:", err);
            toast.error("Lỗi khi xóa danh mục, vui lòng kiểm tra lại server JSON (db.json).");
        } finally {
            setOpenDelete(false);
            setDeleteCategoryId(null);
        }
    };

    return (
        <Box className="p-6">
            <ToastContainer />
            {/* Tiêu đề và thanh công cụ */}
            <Box className="flex justify-between items-center mb-4">
                <Typography variant="h5" gutterBottom>
                    <b>Danh mục</b>
                </Typography>
                <Button
                    variant="contained"
                    startIcon={<Add />}
                    onClick={() => setOpenAdd(true)}
                >
                    Thêm mới danh mục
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
                        <MenuItem value="Đang hoạt động">Đang hoạt động</MenuItem>
                        <MenuItem value="Ngừng hoạt động">Ngừng hoạt động</MenuItem>
                    </Select>
                </FormControl>

                <FormControl size="small">
                    <InputLabel>Sắp xếp theo</InputLabel>
                    <Select
                        value={sortBy}
                        label="Sắp xếp theo"
                        onChange={(e) => setSortBy(e.target.value as "name" | "createdAt")}
                        sx={{ minWidth: 150 }}
                    >
                        <MenuItem value="name">Tên danh mục</MenuItem>
                        <MenuItem value="createdAt">Thời gian tạo</MenuItem>
                    </Select>
                </FormControl>

                <TextField
                    size="small"
                    placeholder="Tìm kiếm danh mục theo tên..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    sx={{ width: 250 }}
                />
            </Box>

            {/* Bảng danh mục */}
            <TableContainer component={Paper}>
                <Table>
                    <TableHead>
                        <TableRow>
                            <TableCell>Mã danh mục</TableCell>
                            <TableCell>Tên danh mục</TableCell>
                            <TableCell>Trạng thái</TableCell>
                            <TableCell>Thời gian tạo</TableCell>
                            <TableCell>Chức năng</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {paginatedCategories.map((cat) => (
                            <TableRow key={cat.id}>
                                <TableCell>{cat.id}</TableCell>
                                <TableCell>{cat.name}</TableCell>
                                <TableCell>
                                    <span
                                        className={
                                            cat.status === "Đang hoạt động"
                                                ? "text-green-600"
                                                : "text-red-600"
                                        }
                                    >
                                        ● {cat.status}
                                    </span>
                                </TableCell>
                                <TableCell>{new Date(cat.createdAt).toLocaleString()}</TableCell>
                                <TableCell>
                                    <IconButton
                                        color="primary"
                                        onClick={() => {
                                            setEditData(cat);
                                            setOpenEdit(true);
                                        }}
                                    >
                                        <Edit fontSize="small" />
                                    </IconButton>
                                    <IconButton
                                        color="error"
                                        onClick={() => initiateDelete(cat.id)}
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

            {/* Hộp thoại thêm danh mục */}
            <AddCategoryDialog
                open={openAdd}
                onClose={() => setOpenAdd(false)}
                onSubmit={handleAdd}
            />

            {/* Hộp thoại chỉnh sửa danh mục */}
            {editData && (
                <EditCategoryDialog
                    open={openEdit}
                    onClose={() => setOpenEdit(false)}
                    data={editData}
                    onSubmit={handleEdit}
                />
            )}

            {/* Hộp thoại xác nhận xóa */}
            <Dialog open={openDelete} onClose={() => setOpenDelete(false)}>
                <DialogTitle>Xác nhận xóa danh mục</DialogTitle>
                <DialogContent>
                    <Typography>Bạn có chắc chắn muốn xóa danh mục này?</Typography>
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

// Hộp thoại thêm danh mục
function AddCategoryDialog({
    open,
    onClose,
    onSubmit,
}: {
    open: boolean;
    onClose: () => void;
    onSubmit: (c: Category) => Promise<boolean>; // Trả về true nếu thành công
}) {
    const [id, setId] = useState("");
    const [name, setName] = useState("");
    const [status, setStatus] = useState("Đang hoạt động");
    const [errors, setErrors] = useState({ id: "", name: "" });

    const handleSubmit = async () => {
        let valid = true;
        const newErrors = { id: "", name: "" };

        if (!id.trim()) {
            newErrors.id = "Mã danh mục không được để trống";
            valid = false;
        }
        if (!name.trim()) {
            newErrors.name = "Tên danh mục không được để trống";
            valid = false;
        }

        setErrors(newErrors);
        if (!valid) return;

        const newCat = { id, name, status: status as Category["status"], createdAt: "" }; // createdAt được thêm trong handleAdd
        const success = await onSubmit(newCat);
        if (success) {
            setId("");
            setName("");
            setStatus("Đang hoạt động");
            setErrors({ id: "", name: "" });
            onClose();
        }
    };

    return (
        <Dialog open={open} onClose={onClose}>
            <DialogTitle>Thêm mới danh mục</DialogTitle>
            <DialogContent>
                <TextField
                    label="Mã danh mục"
                    fullWidth
                    margin="dense"
                    value={id}
                    onChange={(e) => setId(e.target.value)}
                    error={!!errors.id}
                    helperText={errors.id}
                />
                <TextField
                    label="Tên danh mục"
                    fullWidth
                    margin="dense"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    error={!!errors.name}
                    helperText={errors.name}
                />
                <RadioGroup
                    row
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                >
                    <FormControlLabel
                        value="Đang hoạt động"
                        control={<Radio />}
                        label="Đang hoạt động"
                    />
                    <FormControlLabel
                        value="Ngừng hoạt động"
                        control={<Radio />}
                        label="Ngừng hoạt động"
                    />
                </RadioGroup>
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

// Hộp thoại chỉnh sửa danh mục
function EditCategoryDialog({
    open,
    onClose,
    data,
    onSubmit,
}: {
    open: boolean;
    onClose: () => void;
    data: Category;
    onSubmit: (c: Category) => Promise<boolean>; // Trả về true nếu thành công
}) {
    const [name, setName] = useState(data.name);
    const [status, setStatus] = useState(data.status);
    const [errors, setErrors] = useState({ name: "" });

    const handleSubmit = async () => {
        let valid = true;
        const newErrors = { name: "" };

        if (!name.trim()) {
            newErrors.name = "Tên danh mục không được để trống";
            valid = false;
        }

        setErrors(newErrors);
        if (!valid) return;

        const updated = { ...data, name, status: status as Category["status"] };
        const success = await onSubmit(updated);
        if (success) onClose();
    };

    return (
        <Dialog open={open} onClose={onClose}>
            <DialogTitle>Cập nhật danh mục</DialogTitle>
            <DialogContent>
                <TextField
                    label="Mã danh mục"
                    fullWidth
                    margin="dense"
                    value={data.id}
                    disabled
                />
                <TextField
                    label="Tên danh mục"
                    fullWidth
                    margin="dense"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    error={!!errors.name}
                    helperText={errors.name}
                />
                <RadioGroup
                    row
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                >
                    <FormControlLabel
                        value="Đang hoạt động"
                        control={<Radio />}
                        label="Đang hoạt động"
                    />
                    <FormControlLabel
                        value="Ngừng hoạt động"
                        control={<Radio />}
                        label="Ngừng hoạt động"
                    />
                </RadioGroup>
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