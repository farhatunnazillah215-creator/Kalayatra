import { lazy, Suspense } from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { AuthProvider } from "./lib/auth";
import Landing from "./pages/Landing";
import Home from "./pages/Home";
import Pid from "./pages/Pid";
import "./index.css";
import TombolSuara from "./components/TombolSuara";
import { pasangBunyiKlik } from "./lib/suara";
pasangBunyiKlik();
// Phaser hanya diunduh saat halaman petualangan dibuka
const Petualangan = lazy(() => import("./petualangan/Petualangan"));
ReactDOM.createRoot(document.getElementById("root")!).render(
  <AuthProvider><BrowserRouter><Routes>
    <Route path="/beranda" element={<Home />} />
    <Route path="/petualangan" element={<Suspense fallback={<p className="p-6">Menyiapkan petualangan…</p>}><Petualangan /></Suspense>} />
    <Route path="/pid" element={<Pid />} />
    <Route path="*" element={<Landing />} />
  </Routes><TombolSuara /></BrowserRouter></AuthProvider>
);
