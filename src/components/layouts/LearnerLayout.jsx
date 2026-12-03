import { Outlet, NavLink } from "react-router-dom";

export default function LearnerLayout({ user }) {
  return (
    <div className="learner-layout">
      <header>
        <h1>EduLearn LMS</h1>
        <p>Bienvenue, {user.name} !</p>
      </header>
      <nav>
        <NavLink to={"/learner"}>
          Dashboard
        </NavLink>
        <NavLink to={"/learner/courses"}>
          Mes cours
        </NavLink>
      </nav>

      <main>
        <Outlet />
      </main>
    </div>
  );
}
