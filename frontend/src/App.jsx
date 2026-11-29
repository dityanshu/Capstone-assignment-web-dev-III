import { Routes, Route } from "react-router-dom";
import Layout from "./components/Layout";
import ProtectedRoute from "./components/ProtectedRoute";
import Home from "./pages/Home";
import { Login, Register } from "./pages/Auth";
import Dashboard from "./pages/Dashboard";
import RequestForm from "./pages/RequestForm";
import Profile from "./pages/Profile";
import Admin from "./pages/Admin";
export default function App(){return <Routes><Route element={<Layout/>}><Route index element={<Home/>}/><Route path="/login" element={<Login/>}/><Route path="/register" element={<Register/>}/><Route path="/dashboard" element={<ProtectedRoute><Dashboard/></ProtectedRoute>}/><Route path="/new-request" element={<ProtectedRoute roles={["hospital"]}><RequestForm/></ProtectedRoute>}/><Route path="/profile" element={<ProtectedRoute roles={["donor"]}><Profile/></ProtectedRoute>}/><Route path="/admin" element={<ProtectedRoute roles={["admin"]}><Admin/></ProtectedRoute>}/><Route path="*" element={<main className="container"><h1>Page not found</h1></main>}/></Route></Routes>;}
