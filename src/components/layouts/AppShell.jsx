
import { Outlet } from "react-router-dom";
import Button from "../common/Button";

function AppShell({ user, onLogout }) {
  return (
    <div className="app-shell">
      <header>
        <div>
          <h1>EduLearn LMS</h1>
          <p>
            {user.name} ({user.role})
          </p>
        </div>

        <Button onClick={onLogout}>
          Logout
        </Button>
      </header>

      <main>
        <Outlet />
      </main>
    </div>
  );
}

export default AppShell;
