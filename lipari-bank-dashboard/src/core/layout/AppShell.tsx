import { Outlet } from "react-router-dom";
import Header from "./Header";
import Sidebar from "./Sidebar";

// componente che contiene header e sidebar e che vengono sempre mostrati
// in ogni route grazie ad <Outlet/> che permette tutto ciò.
function AppShell() {
  return (
    <div className="app-shell">
      <Header />
      <div className="app-body">
        <Sidebar />
        <main className="app-main">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default AppShell;
