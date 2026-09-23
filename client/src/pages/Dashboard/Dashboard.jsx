import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api/axios";
import Logo from "../../assets/Logo.svg";
import "../Dashboard/Dashboard.css";

function Dashboard() {
  const [user, setUser] = useState(null);
  const [error, setError] = useState("");
  const [starting, setStarting] = useState(false);
  const [accepted, setAccepted] = useState(false);

  const navigate = useNavigate();

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const response = await api.get("/api/me");

        console.log("CURRENT USER:", response.data.user);

        setUser(response.data.user);
      } catch (error) {
        console.error(error);

        setError(error.response?.data?.message || "Failed to load user");
      }
    };

    fetchUser();
  }, []);

  const handleStartInterview = async () => {
    if (!accepted || starting) return;

    setStarting(true);
    setError("");

    try {
      /*
       * Request browser fullscreen.
       */
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      }

      /*
       * Start / recover interview.
       */
      const response = await api.post("/api/interviews/start");

      console.log("INTERVIEW STARTED:", response.data);

      navigate("/interview");
    } catch (error) {
      console.error("START INTERVIEW ERROR:", error.response?.data);

      /*
       * Existing interview.
       *
       * We still go to the interview page.
       */
      if (error.response?.status === 409) {
        console.log("Existing interview:", error.response.data.interview);

        navigate("/interview");

        return;
      }

      /*
       * Fullscreen could have been rejected.
       */
      if (error?.name === "NotAllowedError" || error?.name === "TypeError") {
        setError(
          "İmtahana başlamaq üçün tam ekran rejiminə icazə verilməlidir.",
        );

        return;
      }

      setError(error.response?.data?.message || "Failed to start interview");
    } finally {
      setStarting(false);
    }
  };

  const handleLogout = async () => {
    try {
      await api.post("/api/logout");

      navigate("/login");
    } catch (error) {
      console.error("Logout failed:", error);

      setError("Logout failed");
    }
  };

  /*
   * Loading state
   */
  if (!user) {
    return (
      <div className="dashboard-page">
        <div className="dashboard-loading">
          <h1>Dashboard</h1>

          {error ? <p>{error}</p> : <p>Loading...</p>}
        </div>
      </div>
    );
  }

  const candidate = user.candidate_profile;

  const fullName = [candidate?.name, candidate?.surname, candidate?.patronymic]
    .filter(Boolean)
    .join(" ");

  const email = user.email || "user@gmail.com";

  /*
   * Screenshot information
   */
  const examDuration = "30 dəqiqə";
  const questionCount = "10";
  const attemptCount = "1";

  const rules = [
    "“İmtahana başla” düyməsinə klik etdiyiniz anda 30 dəqiqəlik geri sayım başlayır və dayandırıla bilməz.",

    "Qiymətləndirmədə ümumilikdə 10 sual təqdim olunur: 4 asan, 4 orta və 2 çətin sual.",

    "Suallar təsadüfi ardıcıllıqla, hər dəfə bir sual olmaqla təqdim olunur. Göndərdiyiniz suala yenidən qayıda bilməzsiniz.",

    "Çoxseçimli sualların cavab variantlarının ardıcıllığı hər cəhddə təsadüfi dəyişdirilir.",

    "Tab dəyişmək, pəncərəni kiçiltmək və tam ekran rejimindən çıxmaq proktorinq hadisəsi kimi qeydə alınır.",

    "Sağ klik, kopyalama, kəsmə və yapışdırma funksiyaları qiymətləndirmə zamanı deaktiv edilir.",

    "Ctrl+C, Ctrl+V, Ctrl+A, F12 və digər ümumi klaviatura qısayolları bloklanır və qeydə alınır.",

    "Qiymətləndirmə tam ekran rejimində keçirilməlidir. Üzünüz görünən vəziyyətdə olmalı, mikrofonunuz aktiv və ekran paylaşımınız açıq olmalıdır.",

    "Vaxt 0-a çatdıqda qiymətləndirmə avtomatik olaraq göndərilir.",

    "Qısa cavab tələb edən suallar isə qəbul komandası tərəfindən əl ilə yoxlanılır.",

    "IP ünvanınız, cihaz məlumatlarınız və bütün proktorinq hadisələri qeydə alınır.",

    "Kənar yardım, süni intellekt alətləri və əlavə cihazlardan istifadə etmək qadağandır.",
  ];

  return (
    <div className="dashboard-page">
      {/* =================================================
          LOGO
      ================================================== */}

      <header className="dashboard-header">
        <img src={Logo} alt="Hirely" className="dashboard-logo" />

        <span className="dashboard_logo_name">Hirely</span>
      </header>

      <main className="dashboard-main">
        {/* =================================================
            EXAM INFORMATION
        ================================================== */}

        <section className="exam-info-card">
          {/* Header */}

          <div className="card-header card-header-dark">
            <div className="info-icon">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="16"
                height="16"
                viewBox="0 0 16 16"
                fill="none"
              >
                <g clipPath="url(#clip0_2071_1471)">
                  <path
                    d="M8.00065 10.6663V7.99967M8.00065 5.33301H8.00732M14.6673 7.99967C14.6673 11.6816 11.6825 14.6663 8.00065 14.6663C4.31875 14.6663 1.33398 11.6816 1.33398 7.99967C1.33398 4.31778 4.31875 1.33301 8.00065 1.33301C11.6825 1.33301 14.6673 4.31778 14.6673 7.99967Z"
                    stroke="#FFFEFF"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </g>

                <defs>
                  <clipPath id="clip0_2071_1471">
                    <rect width="16" height="16" fill="white" />
                  </clipPath>
                </defs>
              </svg>
            </div>

            <span className="card-title card-title-light">
              İmtahan məlumatları
            </span>
          </div>

          {/* Information */}

          <div className="exam-info-body">
            {/* Row 1 */}

            <div className="info-row">
              <div className="info-item">
                <span className="info-label">Namizəd</span>

                <span className="info-value">{fullName || "ad/soyad"}</span>
              </div>

              <div className="info-item">
                <span className="info-label">E-poçt</span>

                <span className="info-value">{email}</span>
              </div>
            </div>

            {/* Row 2 */}

            <div className="info-row">
              <div className="info-item">
                <span className="info-label">İmtahan müddəti</span>

                <span className="info-value">{examDuration}</span>
              </div>

              <div className="info-item">
                <span className="info-label">Suallar</span>

                <span className="info-value">{questionCount}</span>
              </div>
            </div>

            {/* Row 3 */}

            <div className="info-row">
              <div className="info-item">
                <span className="info-label">Format</span>

                <span className="info-value">
                  Çoxseçimli suallar + qısa cavablar
                </span>
              </div>

              <div className="info-item">
                <span className="info-label">Cəhd sayı</span>

                <span className="info-value">{attemptCount}</span>
              </div>
            </div>
          </div>
        </section>

        {/* =================================================
            EXAM RULES
        ================================================== */}

        <section className="rules-card">
          {/* Header */}

          <div className="card-header card-header-light">
            <div className="warning-icon">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="16"
                height="16"
                viewBox="0 0 16 16"
                fill="none"
              >
                <path
                  d="M8.00049 6.00015V8.66682M8.00049 11.3335H8.00715M7.07737 2.59464L1.59411 12.0657C1.28997 12.591 1.1379 12.8537 1.16038 13.0693C1.17998 13.2573 1.2785 13.4282 1.4314 13.5394C1.60671 13.6668 1.91022 13.6668 2.51723 13.6668H13.4837C14.0908 13.6668 14.3943 13.6668 14.5696 13.5394C14.7225 13.4282 14.821 13.2573 14.8406 13.0693C14.8631 12.8537 14.711 12.591 14.4069 12.0657L8.92361 2.59463C8.62056 2.07119 8.46904 1.80947 8.27135 1.72157C8.09892 1.64489 7.90206 1.64489 7.72962 1.72157C7.53194 1.80947 7.38041 2.07119 7.07737 2.59464Z"
                  stroke="#221F21"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>

            <span className="card-title card-title-dark">
              İmtahan qaydaları
            </span>
          </div>

          {/* Rules */}

          <div className="rules-body">
            {rules.map((rule, index) => (
              <div className="rule-item" key={index}>
                <span className="rule-number">{index + 1}</span>

                <span className="rule-text">{rule}</span>
              </div>
            ))}
          </div>
        </section>

        {/* =================================================
            CONFIRMATION
        ================================================== */}

        <section className="agreement-card">
          <label className="agreement-label">
            <input
              className="agreement-checkbox"
              type="checkbox"
              checked={accepted}
              onChange={(e) => setAccepted(e.target.checked)}
            />

            <span className="agreement-text">
              İmtahan qaydalarını oxuduğumu və başa düşdüyümü təsdiq edirəm.
              Qaydalara əməl edəcəyimi və kənar yardım, süni intellekt alətləri
              və əlavə cihazlardan istifadə etməyəcəyimi qəbul edirəm.
              Qaydaların pozulmasının kənarlaşdırılma ilə nəticələnə biləcəyini
              anlayıram.
            </span>
          </label>
        </section>

        {/* =================================================
            ERROR
        ================================================== */}

        {error && <div className="dashboard-error">{error}</div>}

        {/* =================================================
            START BUTTON
        ================================================== */}

        <button
          className="start-button"
          type="button"
          onClick={handleStartInterview}
          disabled={!accepted || starting}
        >
          {starting ? "İmtahan başlayır..." : "İmtahana Başla"}
        </button>

        {/* =================================================
            LOGOUT
        ================================================== */}

        <button className="logout-button" type="button" onClick={handleLogout}>
          Çıxış
        </button>
      </main>
    </div>
  );
}

export default Dashboard;
