import { useEffect, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import api from "../services/api";
import "./Navbar.css";

function Navbar() {
    const [menuOpen, setMenuOpen] = useState(false);
    const [user, setUser] = useState(null);

    const navigate = useNavigate();

    const closeMenu = () => {
        setMenuOpen(false);
    };

    useEffect(() => {
        async function checkUser() {
            const token = localStorage.getItem("access_token");

            if (!token) {
                setUser(null);
                return;
            }

            try {
                const savedUser = localStorage.getItem("user");

                if (savedUser) {
                    setUser(JSON.parse(savedUser));
                    return;
                }

                const response = await api.get("auth/me/", {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                });

                setUser(response.data);

                localStorage.setItem(
                    "user",
                    JSON.stringify(response.data)
                );
            } catch (error) {
                console.error("User Fetch Error:", error);
                setUser(null);
            }
        }

        checkUser();

        window.addEventListener("authChanged", checkUser);

        return () => {
            window.removeEventListener("authChanged", checkUser);
        };
    }, []);

    function handleLogout() {
        localStorage.removeItem("access_token");
        localStorage.removeItem("refresh_token");
        localStorage.removeItem("user");

        setUser(null);
        window.dispatchEvent(new Event("authChanged"));

        closeMenu();
        navigate("/login");
    }

    const displayName =
        user?.first_name ||
        user?.username ||
        user?.email ||
        "User";

    return (
        <nav className="navbar navbar-expand-lg navbar-dark bg-dark sticky-top scc-navbar">
            <div className="container">

                <Link
                    className="navbar-brand fw-bold"
                    to="/"
                    onClick={closeMenu}
                >
                    <i className="bi bi-code-square text-info me-2"></i>
                    SAKSHAM
                </Link>

                <button
                    className="navbar-toggler scc-toggler"
                    type="button"
                    onClick={() => setMenuOpen(!menuOpen)}
                    aria-label="Toggle navigation"
                    aria-expanded={menuOpen}
                    aria-controls="sccNavbarMenu"
                >
                    <span className="navbar-toggler-icon"></span>
                </button>

                <div
                    id="sccNavbarMenu"
                    className={`collapse navbar-collapse scc-navbar-collapse ${
                        menuOpen ? "show" : ""
                    }`}
                >
                    <ul className="navbar-nav ms-auto align-items-lg-center gap-lg-3">

                        {[
                            ["Home", "/"],
                            ["Courses", "/courses"],
                            ["Faculty", "/faculty"],
                            ["About", "/about"],
                            ["Contact", "/contact"],
                        ].map(([label, path]) => (
                            <li className="nav-item" key={path}>
                                <NavLink
                                    className="nav-link"
                                    to={path}
                                    end={path === "/"}
                                    onClick={closeMenu}
                                >
                                    {label}
                                </NavLink>
                            </li>
                        ))}

                        {user ? (
                            <>
                                <li className="nav-item">
                                    <span className="nav-link text-info fw-semibold">
                                        <i className="bi bi-person-circle me-2"></i>
                                        Welcome, {displayName}
                                    </span>
                                </li>

                                <li className="nav-item">
                                    <button
                                        className="btn btn-outline-danger"
                                        onClick={handleLogout}
                                    >
                                        <i className="bi bi-box-arrow-right me-2"></i>
                                        Logout
                                    </button>
                                </li>
                            </>
                        ) : (
                            <>
                                <li className="nav-item">
                                    <Link
                                        className="btn btn-outline-info"
                                        to="/login"
                                        onClick={closeMenu}
                                    >
                                        Login
                                    </Link>
                                </li>

                                <li className="nav-item">
                                    <Link
                                        className="btn btn-info text-dark"
                                        to="/register"
                                        onClick={closeMenu}
                                    >
                                        Register
                                    </Link>
                                </li>
                            </>
                        )}

                    </ul>
                </div>
            </div>
        </nav>
    );
}

export default Navbar;