import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import AdminRoutes from "./routes/AdminRoutes";
import UserRoutes from "./routes/UserRoutes";
import { AuthProvider } from './context/AuthContext'; 
import ConfirmAccount from './pages/ConfirmAccount';
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";


function App() {
  return (
    <Routes>
      <Route path="/admin/*" element={    <AuthProvider><AdminRoutes /></AuthProvider>} />
      <Route path="/*" element={<UserRoutes />} />
      <Route path="/confirm-account" element={<ConfirmAccount />} />
    </Routes>
    
  );
}

export default App;
