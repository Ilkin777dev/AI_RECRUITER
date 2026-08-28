import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from '../api/axios';

export default function Login() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');

    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();

        setMessage('');
        setError('');

        try {
            await api.get('/sanctum/csrf-cookie');

            const response = await api.post('/api/login', {
                email,
                password,
            });

            const data = response.data;

            setMessage(data.message);

            navigate('/dashboard');

            //Удали после того как положишь проект на прод
            console.log(data);
        } catch (error) {
            setError(
                error.response?.data?.message || 'Login failed'
            );
        }
    };

    return (
        <div>
            <h2>Login</h2>

            <form onSubmit={handleSubmit}>
                <input
                    type="email"
                    placeholder="Email..."
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                />

                <input
                    type="password"
                    placeholder="Password..."
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                />

                <button type="submit">
                    Login
                </button>
            </form>

            {message && <p>{message}</p>}
            {error && <p>{error}</p>}
        </div>
    );
}