import { NavLink, Outlet } from "react-router-dom";

function Layout() {
  const navItems = [
    { name: "Home", path: "/", icon: "🏠" },
    { name: "Tasks", path: "/tasks", icon: "📋" },
  ];

  return (
    <div className="min-h-screen flex bg-gray-100">

      <aside className="w-64 bg-white shadow-md p-6">
        <h1 className="text-2xl font-bold text-blue-600 mb-10">
          TaskFlow
        </h1>

        <nav className="space-y-3">
          {navItems.map((item) => (
            <NavLink
              key={item.name}
              to={item.path}
              end={item.path === "/"}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-lg font-medium transition ${
                  isActive
                    ? "bg-blue-600 text-white"
                    : "text-gray-600 hover:bg-gray-100"
                }`
              }
            >
              <span>{item.icon}</span>
              <span>{item.name}</span>
            </NavLink>
          ))}
        </nav>
      </aside>

      <main className="flex-1 p-8">
        <Outlet />
      </main>

    </div>
  );
}

export default Layout;