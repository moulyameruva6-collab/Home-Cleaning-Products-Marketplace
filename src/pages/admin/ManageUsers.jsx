
import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import "../../styles/ManageUsers.css";

const BACKEND_URL =
  window.location.hostname === "localhost"
    ? "http://localhost:5000"
    : "https://home-cleaning-products-marketplace.onrender.com";

const ManageUsers = () => {
  const [search, setSearch] = useState("");
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deletingId, setDeletingId] = useState(null);

  const currentUser = useSelector(
    (state) => state.user.currentUser
  );

  const admin = {
    id: "ADMIN",
    name: "Admin",
    email: "admin@gmail.com",
    role: "admin",
    status:
      currentUser?.role?.toLowerCase() === "admin"
        ? "Active"
        : "Registered",
  };

  const fetchUsers = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(`${BACKEND_URL}/api/users`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load users");
      }

      const userList = Array.isArray(data)
        ? data
        : data.users || [];

      setUsers(
        userList.map((user) => ({
          ...user,
          id: String(user.id),
          name: user.name || user.full_name || "Customer",
        }))
      );
    } catch (err) {
      setError(err.message || "Unable to connect to server");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const customerUsers = users.filter(
    (user) =>
      user.email?.toLowerCase() !== admin.email.toLowerCase() &&
      user.role?.toLowerCase() !== "admin"
  );

  const allUsers = [admin, ...customerUsers];

  const filteredUsers = allUsers.filter((user) => {
    const name = user.name || "";
    const email = user.email || "";

    return (
      name.toLowerCase().includes(search.toLowerCase()) ||
      email.toLowerCase().includes(search.toLowerCase())
    );
  });

  const handleDelete = async (id) => {
    if (id === "ADMIN") return;

    const confirmDelete = window.confirm(
      "Are you sure you want to remove this user?"
    );

    if (!confirmDelete) return;

    try {
      setDeletingId(id);

      const response = await fetch(
        `${BACKEND_URL}/api/users/${id}`,
        {
          method: "DELETE",
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to remove user");
      }

      setUsers((previousUsers) =>
        previousUsers.filter(
          (user) => String(user.id) !== String(id)
        )
      );

      alert("User removed successfully!");
    } catch (err) {
      alert(err.message || "Unable to remove user");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="manage-users">
      <div className="users-header">
        <div>
          <h1>Manage Users</h1>
          <p>View and manage Admin and registered customers.</p>
        </div>

        <div className="users-count">
          Total Users: {allUsers.length}
        </div>
      </div>

      <div className="users-summary">
        <div className="user-summary-card">
          <span>👥</span>
          <div>
            <h3>Total Users</h3>
            <h2>{allUsers.length}</h2>
          </div>
        </div>

        <div className="user-summary-card">
          <span>🛍️</span>
          <div>
            <h3>Registered Customers</h3>
            <h2>{customerUsers.length}</h2>
          </div>
        </div>
      </div>

      <div className="users-search">
        <input
          type="text"
          placeholder="Search by name or email..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="users-table-container">
        {loading ? (
          <div className="no-users">
            <h2>Loading Users...</h2>
            <p>Please wait.</p>
          </div>
        ) : error ? (
          <div className="no-users">
            <h2>Unable to Load Users</h2>
            <p>{error}</p>
            <button onClick={fetchUsers}>Retry</button>
          </div>
        ) : filteredUsers.length === 0 ? (
          <div className="no-users">
            <h2>No Users Found</h2>
            <p>No users match your search.</p>
          </div>
        ) : (
          <table className="users-table">
            <thead>
              <tr>
                <th>User ID</th>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {filteredUsers.map((user) => (
                <tr key={user.id}>
                  <td>#{user.id}</td>

                  <td className="user-name">
                    {user.name || "Customer"}
                  </td>

                  <td>{user.email}</td>

                  <td>
                    <span className="user-role">
                      {user.id === "ADMIN" ? "Admin" : "Customer"}
                    </span>
                  </td>

                  <td>
                    <span className="user-active">
                      {user.id === "ADMIN"
                        ? admin.status
                        : "Registered"}
                    </span>
                  </td>

                  <td>
                    {user.id === "ADMIN" ? (
                      <span>Protected</span>
                    ) : (
                      <button
                        className="delete-user-btn"
                        onClick={() => handleDelete(user.id)}
                        disabled={deletingId === user.id}
                      >
                        {deletingId === user.id
                          ? "Removing..."
                          : "Remove"}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default ManageUsers;
