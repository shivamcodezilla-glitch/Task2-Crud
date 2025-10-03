import React, { useEffect, useState } from "react";
import axios from "axios";
import { Button, Modal, Form, Pagination } from "react-bootstrap";
import { useOutletContext } from "react-router-dom";

const Home = () => {
  const { isOpen } = useOutletContext();

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [userPerPage] = useState(8);
  const [totalUsers, setTotalUsers] = useState(0);
  const [searchTerm, setSearchTerm] = useState("");
  const [genderFilter, setGenderFilter] = useState("");

  const [showModal, setShowModal] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
  });

  const [showReadModal, setShowReadModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const limit = 100;
        const res = searchTerm
          ? await axios.get(
              `https://dummyjson.com/users/search?q=${searchTerm}&limit=${limit}`
            )
          : await axios.get(`https://dummyjson.com/users?limit=${limit}`);

        let filteredUsers = res.data.users;

        if (genderFilter) {
          filteredUsers = filteredUsers.filter(
            (u) => u.gender.toLowerCase() === genderFilter
          );
        }

        setTotalUsers(filteredUsers.length);

        const start = (currentPage - 1) * userPerPage;
        setUsers(filteredUsers.slice(start, start + userPerPage));
      } catch (err) {
        console.error("Error fetching users:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchUsers();
  }, [currentPage, searchTerm, genderFilter]);

  const totalPages = Math.ceil(totalUsers / userPerPage);
  const pageNumbersToShow = 5;

  const getPageNumbers = () => {
    let start = Math.max(1, currentPage - Math.floor(pageNumbersToShow / 2));
    let end = start + pageNumbersToShow - 1;

    if (end > totalPages) {
      end = totalPages;
      start = Math.max(1, end - pageNumbersToShow + 1);
    }
    return Array.from({ length: end - start + 1 }, (_, i) => start + i);
  };

  const handleChange = (e) =>
    setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSave = async () => {
    if (editingUser) {
      const res = await axios.put(
        `https://dummyjson.com/users/${editingUser.id}`,
        formData
      );
      setUsers(users.map((u) => (u.id === editingUser.id ? res.data : u)));
    } else {
      const res = await axios.post("https://dummyjson.com/users/add", formData);
      setUsers([res.data, ...users]);
    }

    setShowModal(false);
    setEditingUser(null);
    setFormData({ firstName: "", lastName: "", email: "" });
  };

  const handleDelete = async (id) => {
    await axios.delete(`https://dummyjson.com/users/${id}`);
    setUsers(users.filter((u) => u.id !== id));
  };

  if (loading)
    return (
      <div className="d-flex justify-content-center align-items-center vh-100">
        <h5>Loading users...</h5>
      </div>
    );

  return (
    <div className="container mt-4">
      <div
        className="flex-grow-1 p-4"
        style={{
          marginLeft: isOpen ? "250px" : "60px",
          transition: "margin 0.4s ease",
        }}
      >
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h3>Users</h3>

          <div className="d-flex align-items-center gap-3">
            <div className="d-flex mx-4">
              <input
                type="text"
                className="form-control"
                placeholder="Search users..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && setCurrentPage(1)}
              />
              <Button variant="secondary" onClick={() => setCurrentPage(1)}>
                Search
              </Button>
            </div>

            <div>
              <Form.Select
                value={genderFilter}
                onChange={(e) => {
                  setGenderFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-auto"
              >
                <option value="">All Genders</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
              </Form.Select>
            </div>
          </div>
          <Button onClick={() => setShowModal(true)}>+ Add User</Button>
        </div>

        <table className="table table-striped table-bordered">
          <thead className="table-dark">
            <tr>
              <th>ID</th>
              <th>Name</th>
              <th>Email</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id}>
                <td>{u.id}</td>
                <td>
                  {u.firstName} {u.lastName}
                </td>
                <td>{u.email}</td>
                <td className="d-flex justify-content-center gap-2">
                  <Button
                    variant="success"
                    size="sm"
                    onClick={() => {
                      setSelectedUser(u);
                      setShowReadModal(true);
                    }}
                  >
                    Read
                  </Button>
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => {
                      setEditingUser(u);
                      setFormData({
                        firstName: u.firstName,
                        lastName: u.lastName,
                        email: u.email,
                      });
                      setShowModal(true);
                    }}
                  >
                    Edit
                  </Button>
                  <Button
                    variant="danger"
                    size="sm"
                    onClick={() => handleDelete(u.id)}
                  >
                    Delete
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <Pagination className="justify-content-center mt-4">
          <Pagination.Prev
            disabled={currentPage === 1}
            onClick={() => setCurrentPage((prev) => prev - 1)}
            className="px-3 py-2 rounded shadow-sm mx-1"
          />

          {currentPage > 3 && (
            <>
              <Pagination.Item
                onClick={() => setCurrentPage(1)}
                className="px-3 py-2 rounded shadow-sm mx-1"
              >
                1
              </Pagination.Item>
              <Pagination.Ellipsis disabled className="mx-1" />
            </>
          )}

          {getPageNumbers().map((page) => (
            <Pagination.Item
              key={page}
              active={page === currentPage}
              onClick={() => setCurrentPage(page)}
              className={`px-3 py-2 rounded shadow-sm mx-1 ${
                page === currentPage
                  ? "bg-primary text-white fw-bold border-0"
                  : ""
              }`}
            >
              {page}
            </Pagination.Item>
          ))}

          {currentPage < totalPages - 2 && (
            <>
              <Pagination.Ellipsis disabled className="mx-1" />
              <Pagination.Item
                onClick={() => setCurrentPage(totalPages)}
                className="px-3 py-2 rounded shadow-sm mx-1"
              >
                {totalPages}
              </Pagination.Item>
            </>
          )}

          <Pagination.Next
            disabled={currentPage === totalPages}
            onClick={() => setCurrentPage((prev) => prev + 1)}
            className="px-3 py-2 rounded shadow-sm mx-1"
          />
        </Pagination>

        <Modal show={showModal} onHide={() => setShowModal(false)}>
          <Modal.Header closeButton>
            <Modal.Title>{editingUser ? "Edit User" : "Add User"}</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <Form>
              <Form.Group className="mb-3">
                <Form.Label>First Name</Form.Label>
                <Form.Control
                  type="text"
                  name="firstName"
                  value={formData.firstName}
                  onChange={handleChange}
                  placeholder="Enter first name"
                />
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label>Last Name</Form.Label>
                <Form.Control
                  type="text"
                  name="lastName"
                  value={formData.lastName}
                  onChange={handleChange}
                  placeholder="Enter last name"
                />
              </Form.Group>
              <Form.Group>
                <Form.Label>Email</Form.Label>
                <Form.Control
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="Enter email"
                />
              </Form.Group>
            </Form>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowModal(false)}>
              Cancel
            </Button>
            <Button variant="primary" onClick={handleSave}>
              {editingUser ? "Update" : "Save"}
            </Button>
          </Modal.Footer>
        </Modal>

        <Modal show={showReadModal} onHide={() => setShowReadModal(false)}>
          <Modal.Header closeButton>
            <Modal.Title>User Details</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            {selectedUser && (
              <>
                <p>
                  <strong>Name:</strong> {selectedUser.firstName}{" "}
                  {selectedUser.lastName}
                </p>
                <p>
                  <strong>Username:</strong> {selectedUser.username}
                </p>
                <p>
                  <strong>Email:</strong> {selectedUser.email}
                </p>
                <p>
                  <strong>Phone:</strong> {selectedUser.phone}
                </p>
                <p>
                  <strong>Date of birth:</strong> {selectedUser.birthDate}
                </p>
                <p>
                  <strong>Age:</strong> {selectedUser.age}
                </p>
                <p>
                  <strong>Bank-Card number:</strong>{" "}
                  {selectedUser.bank.cardNumber}
                </p>
                <p>
                  <strong>Address:</strong> {selectedUser.address.address},{" "}
                  {selectedUser.address.postalCode},{" "}
                  {selectedUser.address.state}, {selectedUser.address.country}
                </p>
                <p>
                  <strong>University:</strong> {selectedUser.university}
                </p>
                <p>
                  <strong>Company:</strong> {selectedUser.company.name},{" "}
                  {selectedUser.company.address.city}
                </p>
              </>
            )}
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowReadModal(false)}>
              Close
            </Button>
          </Modal.Footer>
        </Modal>
      </div>
    </div>
  );
};

export default Home;
