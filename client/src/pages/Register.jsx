import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";

function Register() {
  const [name, setName] = useState("");
  const [surname, setSurname] = useState("");
  const [patronymic, setPatronymic] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");

  const [positions, setPositions] = useState([]);
  const [positionId, setPositionId] = useState("");

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loadingPositions, setLoadingPositions] = useState(true);

  const navigate = useNavigate();

  useEffect(() => {
    const fetchPositions = async () => {
      try {
        setLoadingPositions(true);

        const response = await api.get("/api/positions");

        console.log("POSITIONS RESPONSE:", response.data);

        let positionsData = [];

        if (Array.isArray(response.data)) {
          positionsData = response.data;
        } else if (Array.isArray(response.data?.position)) {
          positionsData = response.data.position;
        } else if (Array.isArray(response.data?.positions)) {
          positionsData = response.data.positions;
        } else if (Array.isArray(response.data?.data)) {
          positionsData = response.data.data;
        }

        setPositions(positionsData);
      } catch (error) {
        console.error("Failed to load positions:", error);

        setPositions([]);

        setError(
          error.response?.data?.message ||
            "Failed to load positions. Please try again.",
        );
      } finally {
        setLoadingPositions(false);
      }
    };

    fetchPositions();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();

    setMessage("");
    setError("");

    try {
      const response = await api.post("/api/register", {
        name,
        surname,
        patronymic,
        email,
        phone,
        position_id: Number(positionId),
        password,
      });

      const data = response.data;

      setMessage(data.message || "Registration successful!");

      setName("");
      setSurname("");
      setPatronymic("");
      setEmail("");
      setPhone("");
      setPositionId("");
      setPassword("");

      navigate("/login");

      console.log(data);
    } catch (error) {
      console.error("Registration error:", error);

      setError(
        error.response?.data?.message ||
          "Registration failed. Please try again.",
      );
    }
  };

  return (
    <div>
      <h2>Register</h2>

      <form onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />

        <input
          type="text"
          placeholder="Surname"
          value={surname}
          onChange={(e) => setSurname(e.target.value)}
          required
        />

        <input
          type="text"
          placeholder="Patronymic"
          value={patronymic}
          onChange={(e) => setPatronymic(e.target.value)}
        />

        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <input
          type="text"
          placeholder="Phone"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          required
        />

        <select
          value={positionId}
          onChange={(e) => setPositionId(e.target.value)}
          disabled={loadingPositions}
          required
        >
          <option value="">
            {loadingPositions ? "Loading positions..." : "Select position"}
          </option>

          {Array.isArray(positions) &&
            positions.map((position) => (
              <option key={position.id} value={position.id}>
                {position.name}
              </option>
            ))}
        </select>

        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        <button type="submit" disabled={loadingPositions}>
          Register
        </button>
      </form>

      {message && <p>{message}</p>}
      {error && <p>{error}</p>}
    </div>
  );
}

export default Register;
