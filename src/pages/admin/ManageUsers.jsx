
import React, { useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { removeUser } from "../../redux/slices/userSlice";
import "../../styles/ManageUsers.css";

const ManageUsers = () => {
  const dispatch = useDispatch();
  const [search, setSearch] = useState("");

  const users = useSelector(
    (state) => state.user.users || []
  );

  const currentUser = useSelector(
    (state) => state.user.currentUser
  );

  // Admin details
  const admin = {
    id: "ADMIN",
    name: "Admin",
    email: "admin@gmail.com",
    role: "Admin",
    status:
      currentUser?.role === "admin" ? "Active" : "Registered",
  };

  // Customers + Admin
  const allUsers = [
    admin,
    ...users.filter(
      (user) => user.email?.toLowerCase() !== admin.email
    ),
  ];

  const filteredUsers = allUsers.filter((user) => {
    const name = user.name || "";
    const email = user.email || "";

    return (
      name.toLowerCase().includes(search.toLowerCase()) ||
      email.toLowerCase().includes(search.toLowerCase())
    );
  });

  const handleDelete = (id) => {
    if (id === "ADMIN") return;

    const confirmDelete = window.confirm(
      "Are you sure you want to remove this user?"
    );

    if (confirmDelete) {
      dispatch(removeUser(id));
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
            <h2>{users.length}</h2>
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
        {filteredUsers.length === 0 ? (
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
                      {user.role === "Admin" || user.id === "ADMIN"
                        ? "Admin"
                        : "Customer"}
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
                      >
                        Remove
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
