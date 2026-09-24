import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";
import logo from "../assets/images/logo.png";
import logo_blue from "../assets/images/logo_recolor.png";
export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();

    setMessage("");
    setError("");

    try {
      await api.get("/sanctum/csrf-cookie");

      const response = await api.post("/api/login", {
        email,
        password,
      });

      const data = response.data;

      setMessage(data.message);

      navigate("/dashboard");

      //Удали после того как положишь проект на прод
      console.log(data);
    } catch (error) {
      setError(error.response?.data?.message || "Login failed");
    }
  };

  return (
    <div className="default-page">
      <div className="default-content">
        <div className="default-top">
          <div className="default-top-left ">
            <img src={logo} alt="logo" /> LOGO
          </div>
        </div>

        <div className=" default-center">
          <div className="default-register-content">
            <div className="default-top-left">
              <img src={logo_blue} alt="logo" /> LOGO
            </div>
            <div className="register-form-title">
              <h2>Hesabınıza daxil olun</h2>
              <p>Davam etmək üçün e-poçt və şifrənizlə hesabınıza daxil olun</p>
            </div>{" "}
            <form>
              <div className="form-group">
                <label htmlFor="email">E-poçt:</label>
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="E-poçt"
                />
              </div>

              <div className="form-group">
                <label htmlFor="password">Şifrə:</label>
                <input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Şifrə"
                />
              </div>
              <div className="form-buttons">
                <button className="sbmt" type="submit">
                  Daxil ol
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
