import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';

function Dashboard() {
    const [user, setUser] = useState(null);
    const [error, setError] = useState('');

    const navigate = useNavigate();

    useEffect(() => {
        const fetchUser = async () => {
            try {
                const response = await api.get('/api/me');

                setUser(response.data.user);

                console.log('CURRENT USER:', response.data.user);
            } catch (error) {
                setError(
                    error.response?.data?.message || 'Failed to load user'
                );
            }
        };

        fetchUser();
    }, []);

    const handleStartInterview = async () => {
      try {
        const response = await api.post("/api/interviews/start");

        await document.documentElement.requestFullscreen();

        navigate("/interview", {
          state: {
            interview: response.data.interview,
            question: response.data.question,
          },
        });
      } catch (error) {
        console.error(
          error.response?.data?.message || "Failed to start interview",
        );
      }
    };

    const handleLogout = async () => {
        try {
            await api.post('/api/logout');

            navigate('/login');
        } catch (error) {
            console.error('Logout failed:', error);
        }
    };

    return (
        <div>
            <h1>Dashboard</h1>

            {error && <p>{error}</p>}

            {user && (
                <div>
                    <h2>
                        Welcome, {user.candidate_profile?.name}
                    </h2>

                    <p>
                        Full name: {user.candidate_profile?.name}{' '}
                        {user.candidate_profile?.surname}{' '}
                        {user.candidate_profile?.patronymic}
                    </p>

                    <p>
                        Email: {user.email}
                    </p>

                    <p>
                        Position: {user.candidate_profile?.position?.name}
                    </p>

                    <p>
                        Interview status: Not started
                    </p>

                    <button onClick={handleStartInterview}>
                        Start Interview
                    </button>

                    <button onClick={handleLogout}>
                        Logout
                    </button>
                </div>
            )}
        </div>
    );
}

export default Dashboard;