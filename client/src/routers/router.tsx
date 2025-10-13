import { createBrowserRouter } from "react-router-dom";
import Register from "../layout/Register";
import Login from "../layout/Login";
import Dashboard from "../components/Dashboard";
import Home from "../layout/Home";
export const router = createBrowserRouter([
    {
        path: "/dashboard",
        element: <Dashboard />
    },
    {
        path: "/register",
        element: <Register />
    },
    {
        path: "/login",
        element: <Login />
    },
    {
        path: "/home",
        element: <Home />
    }
])