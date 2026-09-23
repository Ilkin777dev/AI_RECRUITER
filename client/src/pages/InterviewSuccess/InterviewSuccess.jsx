import { useNavigate } from "react-router-dom";
import Logo from "../../assets/Logo.svg";
import "../InterviewSuccess/InterviewSuccess.css";

function InterviewSuccess() {
  const navigate = useNavigate();

  const handleClose = () => {
    // Clear active interview data after submission
    sessionStorage.removeItem("interview_questions");
    sessionStorage.removeItem("interview_position");
    sessionStorage.removeItem("interview_answers");
    sessionStorage.removeItem("interview_end_time");
    sessionStorage.removeItem("interview_initializing");

    navigate("/dashboard");
  };

  return (
    <div className="interview-success-page">
      <header className="interview-success-header">
        <div className="interview-success-brand">
          <img src={Logo} alt="Hirely" className="dashboard-logo" />

          <span className="dashboard_logo_name">Hirely</span>
        </div>

        <button
          type="button"
          className="interview-success-register-button"
          onClick={() => navigate("/register")}
        >
          Qeydiyyat
        </button>
      </header>

      <main className="interview-success-content">
        <section className="interview-success-card">
          <div className="interview-success-logo-container">
            <div className="interview-success-logo-box">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="28"
                height="28"
                viewBox="0 0 28 28"
                fill="none"
              >
                <path
                  d="M22.9944 13.9999C22.8739 14.4035 22.7246 14.7924 22.5464 15.1665C21.9804 16.3591 21.1338 17.3968 20.0789 18.1905C20.0033 18.2464 19.9416 18.3192 19.8989 18.403C19.8562 18.4868 19.8335 18.5795 19.8328 18.6735V23.9165C19.8328 24.0712 19.7713 24.2196 19.6619 24.329C19.5525 24.4384 19.4042 24.4999 19.2494 24.4999H13.4161C13.2614 24.4999 13.113 24.4384 13.0036 24.329C12.8942 24.2196 12.8328 24.0712 12.8328 23.9165V21.5832C12.8328 21.4285 12.7713 21.2801 12.6619 21.1707C12.5525 21.0613 12.4042 20.9999 12.2494 20.9999H10.2264C9.65763 21 9.10835 20.7923 8.68189 20.4159C8.25543 20.0395 7.98115 19.5203 7.91061 18.9559L7.69478 17.2292C7.67954 17.1078 7.6265 16.9942 7.54317 16.9046C7.45984 16.815 7.35043 16.7539 7.23044 16.7299L5.94711 16.4732C5.86247 16.4562 5.78266 16.4207 5.71342 16.3691C5.64419 16.3175 5.58726 16.2513 5.54675 16.175C5.50623 16.0988 5.48314 16.0145 5.47914 15.9283C5.47514 15.8421 5.49033 15.756 5.52361 15.6764L7.01111 12.1064C6.95136 10.9985 7.11798 9.89 7.50082 8.84862C7.88366 7.80725 8.47468 6.8548 9.23782 6.04942C10.001 5.24403 10.9202 4.60259 11.9395 4.16424C12.9587 3.7259 14.0566 3.49984 15.1661 3.49986M22.1661 2.33203L22.3178 2.77303C22.548 3.44769 22.9298 4.06062 23.4338 4.5648C23.9378 5.06898 24.5505 5.45099 25.2251 5.68153L25.6661 5.8332L25.2251 5.98486C24.5505 6.21513 23.9375 6.5969 23.4333 7.10088C22.9292 7.60485 22.5471 8.21763 22.3166 8.8922L22.1661 9.3332L22.0144 8.8922C21.7842 8.21754 21.4024 7.60461 20.8984 7.10043C20.3945 6.59625 19.7817 6.21424 19.1071 5.9837L18.6661 5.8332L19.1071 5.68153C19.7818 5.45126 20.3947 5.06949 20.8989 4.56552C21.4031 4.06154 21.7851 3.44876 22.0156 2.7742L22.1661 2.33203Z"
                  stroke="#FFFEFF"
                  stroke-width="2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                />
              </svg>
            </div>
            <span className="interview-success-logo-name">Hirely</span>
          </div>

          <div className="interview-success-text">
            <h1 className="interview-success-title">
              İmtahan cavablarınız
              <br />
              uğurla göndərildi
            </h1>

            <p className="interview-success-subtitle">
              Cavablarınız qeydə alındı. Növbəti mərhələlərlə bağlı işə qəbul
              komandamız sizinlə əlaqə saxlayacaq.
            </p>
          </div>

          <button
            type="button"
            className="interview-success-close-button"
            onClick={handleClose}
          >
            Bağla
          </button>
        </section>
      </main>
    </div>
  );
}

export default InterviewSuccess;
