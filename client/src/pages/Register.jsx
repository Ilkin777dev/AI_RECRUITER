import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';

function Register() {
    const [name, setName] = useState('');
    const [surname, setSurname] = useState('');
    const [patronymic, setPatronymic] = useState('');
    const [email, setEmail] = useState('');
    const [phone, setPhone] = useState('');
    const [password, setPassword] = useState('');

    const [positions, setPositions] = useState([]);
    const [positionId, setPositionId] = useState('');

    const [message, setMessage] = useState('');
    const [error, setError] = useState('');

    const navigate = useNavigate();

    useEffect(() => {
      const fetchPositions = async () => {
        try {
          const response = await api.get("/api/positions");

          console.log("POSITIONS RESPONSE:", response.data);

          setPositions(response.data.positions);
        } catch (error) {
          console.error("Failed to load positions:", error);
        }
      };

      fetchPositions();
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();

        setMessage('');
        setError('');

        try {
            const response = await api.post('/api/register', {
                name,
                surname,
                patronymic,
                email,
                phone,
                position_id: Number(positionId),
                password,
            });

            const data = response.data;

            setMessage(data.message);

            setName('');
            setSurname('');
            setPatronymic('');
            setEmail('');
            setPhone('');
            setPositionId('');
            setPassword('');

            navigate('/login');
            // Удали это после того как на прод будешь заливать
            console.log(data);
        } catch (error) {
            setError(
                error.response?.data?.message || 'Registration failed'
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
                />

                <input
                    type="text"
                    placeholder="Surname"
                    value={surname}
                    onChange={(e) => setSurname(e.target.value)}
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
                />

                <input
                    type="text"
                    placeholder="Phone"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                />

                <select
                    value={positionId}
                    onChange={(e) => setPositionId(e.target.value)}
                >
                    <option value="">
                        Select position
                    </option>

                    {positions.map((position) => (
                        <option
                            key={position.id}
                            value={position.id}
                        >
                            {position.name}
                        </option>
                    ))}
                </select>

                <input
                    type="password"
                    placeholder="Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                />

                <button type="submit">
                    Register
                </button>
            </form>

            {message && <p>{message}</p>}
            {error && <p>{error}</p>}
        </div>
    );
}

export default Register;