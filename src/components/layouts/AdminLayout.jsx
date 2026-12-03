
import { Outlet , NavLink } from "react-router-dom";

export default function AdminLayout() {
  return (
    <div className="admin-layout">
      <nav aria-label="Admin navigation">
        <NavLink to={"/admin"}>
          Dashboard
        </NavLink>

        <NavLink to={"/admin/courses"}>
          Courses
        </NavLink>

      </nav>

      <main> <Outlet/> </main>
    </div>
  )
}
