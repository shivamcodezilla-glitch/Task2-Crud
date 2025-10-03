import axios from "axios";
import { useFormik } from "formik";
import * as Yup from "yup";
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

const Login = () => {
    const navigate = useNavigate();
    const [apiError, setApiError] = useState("");
    const [showPassword, setShowPassword] = useState(false);

    const validationSchema = Yup.object({
        username: Yup.string().required("Username is required"),
        password: Yup.string().required("Password is required"),
    });

    const {
        values,
        handleSubmit,
        handleChange,
        handleBlur,
        touched,
        errors,
        isSubmitting,
    } = useFormik({
        initialValues: {
            username: "",
            password: "",
        },
        validationSchema,
        onSubmit: async (values, { setSubmitting }) => {
            setApiError("");
            try {
                const res = await axios.post("https://dummyjson.com/auth/login", values);

                localStorage.setItem("token", res.data.accessToken);
                localStorage.setItem("user", JSON.stringify(res.data));

                navigate("/dashboard");
            } catch (err) {
                setApiError("Invalid username or password. Please try again.");
            }
            setSubmitting(false);
        },
    });

    useEffect(() => {
        localStorage.setItem("savedUsername", values.username);
        localStorage.setItem("savedPassword", values.password); // ⚠️ only if you want to persist password
    }, [values.username, values.password]);

    return (
        <div
            className="d-flex justify-content-center align-items-center vh-100">
            <div
                className="card p-5 shadow-lg"
                style={{
                    width: "400px",
                    borderRadius: "20px",
                    background: "#fff",
                }}
            >
                <div className="text-center mb-4">
                    <i
                        className="bi bi-person-circle text-primary"
                        style={{ fontSize: "3rem" }}
                    ></i>
                    <h2 className="mt-2">Welcome Back</h2>
                    <p className="text-muted" style={{ fontSize: "0.9rem" }}>
                        Please login to continue
                    </p>
                </div>

                {apiError && <div className="alert alert-danger">{apiError}</div>}

                <form onSubmit={handleSubmit}>
                    <div className="mb-3">
                        <label className="form-label fw-semibold">Username</label>
                        <input
                            type="text"
                            name="username"
                            id="username"
                            placeholder="Enter your username"
                            value={values.username}
                            onChange={handleChange}
                            onBlur={handleBlur}
                            className={`form-control ${touched.username && errors.username ? "is-invalid" : ""
                                }`}
                            style={{ borderRadius: "10px" }}
                        />
                        {touched.username && errors.username && (
                            <div className="invalid-feedback">{errors.username}</div>
                        )}
                    </div>

                    <div className="mb-3">
                        <label className="form-label fw-semibold">Password</label>
                        <div className="input-group">
                            <input
                                type={showPassword ? "text" : "password"}
                                name="password"
                                className={`form-control ${touched.password && errors.password ? "is-invalid" : ""
                                    }`}
                                value={values.password}
                                onChange={handleChange}
                                onBlur={handleBlur}
                                placeholder="Enter password"
                                style={{ borderTopLeftRadius: "10px", borderBottomLeftRadius: "10px" }}
                            />
                            <button
                                type="button"
                                className="btn btn-outline-secondary"
                                onClick={() => setShowPassword(!showPassword)}
                                tabIndex={-1}
                                style={{ borderTopRightRadius: "10px", borderBottomRightRadius: "10px" }}
                            >
                                <i className={`bi ${showPassword ? "bi-eye-slash" : "bi-eye"}`}></i>
                            </button>
                            {touched.password && errors.password && (
                                <div className="invalid-feedback d-block">{errors.password}</div>
                            )}
                        </div>
                    </div>

                    <button
                        type="submit"
                        className="btn btn-primary w-100 py-2 fw-semibold"
                        disabled={isSubmitting}
                        style={{ borderRadius: "10px" }}
                    >
                        {isSubmitting ? (
                            <span>
                                <span
                                    className="spinner-border spinner-border-sm me-2"
                                    role="status"
                                    aria-hidden="true"
                                ></span>
                                Logging in...
                            </span>
                        ) : (
                            "Login"
                        )}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default Login;
