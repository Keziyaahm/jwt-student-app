import React, { useRef, useState } from "react";
import axios from "axios";
import "./App.css";

const API = "https://jwt-student-app-3p8k.onrender.com/api";

const popupStyles = `
    .duplicate-dialog {
        box-sizing: border-box;
        position: fixed;
        inset: 0;
        margin: auto;
        width: min(504px, calc(100vw - 32px));
        max-width: none;
        max-height: calc(100dvh - 32px);
        padding: 24px 28px 26px;
        border: 0;
        border-radius: 25px;
        color-scheme: light;
        background: white;
        color: #071f50;
        box-shadow: 0 20px 52px -12px rgb(3 14 36 / 48%);
        text-align: center;
        font-family: system-ui, "Segoe UI", sans-serif;
        letter-spacing: normal;
        overscroll-behavior: contain;
    }

    .duplicate-dialog::backdrop {
        background: rgb(8 30 68 / 74%);
        -webkit-backdrop-filter: blur(2px);
        backdrop-filter: blur(2px);
    }

    html:has(.duplicate-dialog[open]) {
        overflow: hidden;
    }

    .duplicate-dialog .warning-mark {
        display: grid;
        place-items: center;
        width: 102px;
        height: 102px;
        margin: 14px auto 18px;
        border-radius: 50%;
        color: #ed2639;
        background: #ffdee2;
        box-shadow: 0 0 0 16px #fff1f3;
    }

    .duplicate-dialog h2 {
        margin: 0;
        color: #061f50;
        font: 800 clamp(23px, 6vw, 34px)/1.15 system-ui, sans-serif;
        letter-spacing: -0.85px;
    }

    .duplicate-dialog p {
        margin: 15px auto 24px;
        max-width: 370px;
        color: #59657f;
        font-size: clamp(17px, 4vw, 22px);
        font-weight: 500;
        line-height: 1.35;
    }

    .duplicate-dialog button {
        margin: 0;
        padding: 0;
        border: none;
        cursor: pointer;
        font-family: inherit;
    }

    .duplicate-dialog button:focus-visible {
        outline: 3px solid #357ee8;
        outline-offset: 4px;
    }

    .duplicate-dialog .retry {
        width: min(245px, 100%);
        min-height: 50px;
        border-radius: 12px;
        background: #005bd6;
        color: white;
        font-size: 21px;
        font-weight: 700;
    }

    .duplicate-dialog .retry:hover {
        background: #004ab4;
    }

    .duplicate-dialog .dismiss {
        position: absolute;
        top: 9px;
        right: 9px;
        display: grid;
        place-items: center;
        width: 44px;
        height: 44px;
        border-radius: 50%;
        background: transparent;
        color: #82899b;
    }

    .duplicate-dialog .dismiss:hover {
        color: #183458;
        background: #f1f4f9;
    }

    @media (max-width: 760px) {
        .container > h1 {
            line-height: 1.15;
        }

        .duplicate-dialog p {
            text-wrap: balance;
        }
    }

    @media (max-width: 530px), (max-height: 440px) {
        .duplicate-dialog {
            padding: 22px 16px;
            border-radius: 20px;
        }

        .duplicate-dialog .warning-mark {
            width: 78px;
            height: 78px;
            margin: 10px auto 22px;
            box-shadow: 0 0 0 11px #fff1f3;
        }

        .duplicate-dialog .warning-mark svg {
            width: 54px;
        }

        .duplicate-dialog p {
            max-width: 310px;
        }
    }

    @media (prefers-reduced-motion: no-preference) {
        .duplicate-dialog[open] {
            animation: show-duplicate 180ms ease-out;
        }

        .duplicate-dialog[open] .warning-mark {
            animation: show-warning 350ms ease-out;
        }
    }

    @keyframes show-duplicate {
        from {
            opacity: 0;
            transform: translateY(10px) scale(.97);
        }
    }

    @keyframes show-warning {
        from {
            transform: scale(.75);
        }
        65% {
            transform: scale(1.05);
        }
        to {
            transform: scale(1);
        }
    }
`;

function App() {
    const duplicateDialog = useRef(null);
    const studentNameInput = useRef(null);

    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [token, setToken] = useState(
        localStorage.getItem("token") || ""
    );

    const [students, setStudents] = useState([]);
    const [name, setName] = useState("");
    const [course, setCourse] = useState("");
    const [message, setMessage] = useState("");

    // Admin Login
    const handleLogin = async (e) => {
        e.preventDefault();

        try {
            const response = await axios.post(
                `${API}/login`,
                { username, password }
            );

            const receivedToken = response.data.token;

            localStorage.setItem("token", receivedToken);
            setToken(receivedToken);
            setMessage("Login successful!");

            await fetchStudents(receivedToken);

        } catch (error) {
            setMessage(
                error.response?.data?.message ||
                "Login failed"
            );
        }
    };

    // Get Students
    const fetchStudents = async (jwtToken = token) => {
        try {
            const response = await axios.get(
                `${API}/students`,
                {
                    headers: {
                        Authorization: `Bearer ${jwtToken}`
                    }
                }
            );

            setStudents(response.data.students);

        } catch (error) {
            setMessage(
                error.response?.data?.message ||
                "Unable to fetch students"
            );
        }
    };

    // Add Student
    const addStudent = async (e) => {
        e.preventDefault();

        try {
            await axios.post(
                `${API}/students`,
                {
                    name: name.trim(),
                    course: course.trim()
                },
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            setName("");
            setCourse("");
            setMessage("Student added successfully!");

            await fetchStudents();

        } catch (error) {
            if (error.response?.status === 409) {
                setMessage("");
                duplicateDialog.current?.showModal();
                return;
            }

            setMessage(
                error.response?.data?.message ||
                "Unable to add student"
            );
        }
    };

    // Delete Student
    const deleteStudent = async (id) => {
        try {
            await axios.delete(
                `${API}/students/${id}`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            setMessage("Student deleted successfully!");
            await fetchStudents();

        } catch (error) {
            setMessage(
                error.response?.data?.message ||
                "Delete failed"
            );
        }
    };

    // Logout
    const logout = () => {
        localStorage.removeItem("token");

        setToken("");
        setStudents([]);
        setUsername("");
        setPassword("");
        setName("");
        setCourse("");
        setMessage("Logged out successfully!");
    };

    return (
        <div className="container">

            <h1>Secure Student Management</h1>

            <p className="message">{message}</p>

            {!token ? (

                <form
                    onSubmit={handleLogin}
                    className="login"
                    style={{
                        margin: "20px auto",
                        width: "100%"
                    }}
                >

                    {/* Your Profile Photo */}

                    <div style={{
                        textAlign: "center",
                        marginBottom: "12px"
                    }}>

                        <img
                            src="/profile.jpg"
                            alt="Project developer"
                            style={{
                                width: "112px",
                                height: "112px",
                                objectFit: "cover",
                                borderRadius: "50%",
                                border: "4px solid white",
                                boxShadow: "0 4px 18px rgba(0, 63, 130, 0.18)"
                            }}
                        />

                        <h3 style={{
                            margin: "12px 0 4px"
                        }}>
                            Bollepogu Keziya
                        </h3>

                        <p style={{
                            margin: 0,
                            color: "#65748b"
                        }}>
                            Project Developer
                        </p>

                    </div>

                    <h2>User Login</h2>

                    <input
                        type="text"
                        placeholder="Username"
                        value={username}
                        onChange={(e) =>
                            setUsername(e.target.value)
                        }
                        required
                    />

                    <input
                        type="password"
                        placeholder="Password"
                        value={password}
                        onChange={(e) =>
                            setPassword(e.target.value)
                        }
                        required
                    />

                    <button type="submit">
                        Login
                    </button>

                </form>

            ) : (

                <div>

                    <h2>Student Dashboard</h2>

                    <p>JWT Authentication Successful!</p>

                    <button onClick={logout}>
                        Logout
                    </button>

                    <button onClick={() => fetchStudents()}>
                        Get Students
                    </button>

                    <form
                        onSubmit={addStudent}
                        className="add-form"
                    >
                        <h3>Add New Student</h3>

                        <input
                            ref={studentNameInput}
                            type="text"
                            placeholder="Student Name"
                            value={name}
                            onChange={(e) =>
                                setName(e.target.value)
                            }
                            required
                        />

                        <input
                            type="text"
                            placeholder="Course"
                            value={course}
                            onChange={(e) =>
                                setCourse(e.target.value)
                            }
                            required
                        />

                        <button type="submit">
                            Add Student
                        </button>
                    </form>

                    {/* Duplicate Registration Popup */}

                    <style>{popupStyles}</style>

                    <dialog
                        ref={duplicateDialog}
                        className="duplicate-dialog"
                        aria-labelledby="duplicate-title"
                        aria-describedby="duplicate-description"
                        onClose={() =>
                            studentNameInput.current?.focus()
                        }
                    >

                        <div
                            className="warning-mark"
                            aria-hidden="true"
                        >
                            <svg
                                width="70"
                                height="70"
                                viewBox="0 0 70 70"
                                fill="none"
                            >
                                <circle
                                    cx="35"
                                    cy="35"
                                    r="31"
                                    stroke="currentColor"
                                    strokeWidth="4.5"
                                />

                                <path
                                    d="M35 20V39"
                                    stroke="currentColor"
                                    strokeWidth="6"
                                    strokeLinecap="round"
                                />

                                <circle
                                    cx="35"
                                    cy="50"
                                    r="3.6"
                                    fill="currentColor"
                                />
                            </svg>
                        </div>

                        <h2 id="duplicate-title">
                            Duplicate Registration
                        </h2>

                        <p id="duplicate-description">
                            This student is already registered for this course.
                        </p>

                        <button
                            type="button"
                            className="retry"
                            onClick={() =>
                                duplicateDialog.current.close()
                            }
                        >
                            Try Again
                        </button>

                        <button
                            type="button"
                            className="dismiss"
                            aria-label="Close"
                            onClick={() =>
                                duplicateDialog.current.close()
                            }
                        >
                            <svg
                                width="24"
                                height="24"
                                viewBox="0 0 24 24"
                                aria-hidden="true"
                            >
                                <path
                                    d="M5 5L19 19M19 5L5 19"
                                    stroke="currentColor"
                                    strokeWidth="2.4"
                                    strokeLinecap="round"
                                />
                            </svg>
                        </button>

                    </dialog>

                    <h3>Student List</h3>

                    <table>
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Name</th>
                                <th>Course</th>
                                <th>Action</th>
                            </tr>
                        </thead>

                        <tbody>
                            {students.map((student) => (
                                <tr key={student.id}>
                                    <td>{student.id}</td>
                                    <td>{student.name}</td>
                                    <td>{student.course}</td>
                                    <td>
                                        <button
                                            onClick={() =>
                                                deleteStudent(student.id)
                                            }
                                        >
                                            Delete
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>

                </div>

            )}

        </div>
    );
}

export default App;