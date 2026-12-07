import { AuthProvider } from "./context/AuthContext";
import { OperacionProvider } from "./context/OperacionContext";
import { VigiaProvider } from "./context/VigiaContext";
import { useRefreshSesion } from "./hooks/useRefreshSesion";
import AppRoutes from "./routes/AppRoutes";
import ModalEstacion from "./components/vigia/ModalEstacion";

function RefrescoDeSesion() {
  useRefreshSesion();
  return null;
}

export default function App() {
  return (
    <AuthProvider>
      <RefrescoDeSesion />
      <VigiaProvider>
        <OperacionProvider>
          <AppRoutes />
          <ModalEstacion />
        </OperacionProvider>
      </VigiaProvider>
    </AuthProvider>
  );
}
