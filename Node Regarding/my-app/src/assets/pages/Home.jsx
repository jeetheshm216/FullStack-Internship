function Home() {
  return (
    <div>
      <h2 className="text-3xl font-bold text-gray-800">
        Welcome to TaskFlow 👋
      </h2>

      <p className="text-gray-500 mt-2">
        Manage your tasks and stay productive.
      </p>

      <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">

        <div className="bg-white p-6 rounded-xl shadow-sm">
          <h3 className="text-gray-500">Workspace</h3>
          <p className="text-2xl font-bold mt-2">My Workspace</p>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm">
          <h3 className="text-gray-500">Navigation</h3>
          <p className="text-2xl font-bold mt-2">2 Pages</p>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm">
          <h3 className="text-gray-500">Status</h3>
          <p className="text-2xl font-bold text-green-600 mt-2">
            Active
          </p>
        </div>

      </div>
    </div>
  );
}

export default Home;