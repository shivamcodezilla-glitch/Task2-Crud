import React, { useEffect, useState } from "react";
import { useOutletContext } from "react-router-dom";
import profile from "../../assets/profile.jpg";
import axios from "axios";

const Profile = () => {
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);
  const { isOpen } = useOutletContext();
  const token = localStorage.getItem("token");

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const res = await axios.get("https://dummyjson.com/auth/me", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        setUserData(res.data);
      } catch (err) {
        console.error("Error fetching user: ", err);
      } finally {
        setLoading(false);
      }
    };
    fetchUser();
  }, [token]);

  if (loading) {
    return <div className="text-center mt-5">Loading user details...</div>;
  }

  if (!userData) {
    return (
      <div className="text-center mt-5 text-danger">
        Failed to load user data
      </div>
    );
  }

  console.log("userData", userData);

  return (
    <div>
      <div
        className="flex-grow-1 p-4"
        style={{
          marginLeft: isOpen ? "250px" : "60px",
          transition: "margin 0.4s ease",
        }}
      >
        <div>
          <h2>User Profile</h2>
          <div className="container py-4">
            <div className="card shadow-sm border-0 rounded-3">
              <div className="card-body">
                <div className="d-flex align-items-center mb-3">
                  <img
                    src={profile}
                    alt="User Avatar"
                    className="rounded-circle me-3 border"
                    style={{
                      width: "80px",
                      height: "80px",
                      objectFit: "cover",
                    }}
                  />
                  <div>
                    <h5 className="mb-0">
                      {userData.firstName} {userData.maidenName}{" "}
                      {userData.lastName}
                    </h5>
                    <small className="text-muted">Frontend Developer</small>
                  </div>
                </div>

                <ul className="list-group list-group-flush">
                  <li className="list-group-item">
                    <strong>Role:</strong> {userData.role}
                  </li>
                  <li className="list-group-item">
                    <strong>Username:</strong> {userData.username}
                  </li>
                  <li className="list-group-item">
                    <strong>Email:</strong> {userData.email}
                  </li>
                  <li className="list-group-item">
                    <strong>Phone:</strong> {userData.phone}
                  </li>
                  <li className="list-group-item">
                    <strong>Date of birth:</strong> {userData.birthDate}
                  </li>
                  <li className="list-group-item">
                    <strong>Age:</strong> {userData.age}
                  </li>
                  <li className="list-group-item">
                    <strong>Bank-Card number:</strong> {userData.bank.cardNumber}
                  </li>
                  <li className="list-group-item">
                    <strong>Address:</strong> {userData.address.address},{" "}
                    {userData.address.postalCode}, {userData.address.state},{" "}
                    {userData.address.country}
                  </li>
                  <li className="list-group-item">
                    <strong>University:</strong> {userData.university}
                  </li>
                  <li className="list-group-item">
                    <strong>Company:</strong> {userData.company.name}, {userData.company.address.city}
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
