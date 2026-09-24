import React from "react";
import { useState, useEffect } from "react";
import api from "../../api/axios";
import Select, { components } from "react-select";
function RegisterForm() {
  const [step, setStep] = useState(1);
  const [name, setName] = useState("");
  const [surname, setSurname] = useState("");
  const [patronymic, setPatronymic] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [FINcode, setFINcode] = useState("");
  const [passwordConfirmation, setPasswordConfirmation] = useState("");
  const [positionId, setPositionId] = useState("");
  const [positions, setPositions] = useState([]);
  const positionOptions = positions.map((position) => ({
    value: position.id,
    label: position.name,
  }));
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const CustomPlaceholder = (props) => (
    <components.Placeholder {...props}>
      <div className="select-placeholder">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="16"
          height="16"
          viewBox="0 0 16 16"
          fill="none"
        >
          <path
            d="M14 14L11.6667 11.6667M13.3333 7.66667C13.3333 10.7963 10.7963 13.3333 7.66667 13.3333C4.53705 13.3333 2 10.7963 2 7.66667C2 4.53705 4.53705 2 7.66667 2C10.7963 2 13.3333 4.53705 13.3333 7.66667Z"
            stroke="#6B6B6B"
            stroke-width="1.5"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>

        <span>vəzifə seçin</span>
      </div>
    </components.Placeholder>
  );

  useEffect(() => {
    const fetchPositions = async () => {
      try {
        const response = await api.get("/api/positions");

        console.log("POSITIONS RESPONSE:", response.data);

        setPositions(response.data.position);
      } catch (error) {
        console.error("Failed to load positions:", error);
      }
    };

    fetchPositions();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();

    setMessage("");
    setError("");

    // STEP 1
    if (step === 1) {
      if (!email || !password || !passwordConfirmation) {
        setError("Bütün sahələri doldurun");

        return;
      }
      if (password !== passwordConfirmation) {
        setError("Şifrələr uyğun deyil");
        return;
      }
      setStep(2);
      return;
    }
    //  STEP 2
    if (step === 2) {
      if (!name || !surname || !patronymic) {
        setError("Bütün sahələri doldurun");
        return;
      }
      setStep(3);
      return;
    }
    // STEP 3
    if (step === 3) {
      if (!FINcode || !positionId || !phone) {
        setError("Bütün sahələri doldurun");
        return;
      }
      setIsVerify(true);
      setVerifyStep(1);
      return;
    }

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

      setMessage(data.message);

      setName("");
      setSurname("");
      setPatronymic("");
      setEmail("");
      setPhone("");
      setPositionId("");
      setPassword("");

      // Удали это после того как на прод будешь заливать
      console.log(data);
    } catch (error) {
      setError(error.response?.data?.message || "Registration failed");
    }
  };
  return (
    <>
      {" "}
      <div className="register-form-title">
        <h2>Hesabınızı yaradın</h2>
        <p>
          Platformadan istifadə etməyə başlamaq üçün məlumatlarınızı daxil edin
        </p>
      </div>
      <div className="stepper">
        <div className={`step ${step >= 1 ? "completed" : ""}`}>
          <div className="step-circle">
            {step > 1 ? (
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="17"
                height="17"
                viewBox="0 0 24 24"
                fill="none"
              >
                <path
                  d="M20 6L9 17L4 12"
                  stroke="#FFFEFF"
                  stroke-width="2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                />
              </svg>
            ) : (
              "1"
            )}
          </div>
        </div>

        <div className={`step-line ${step > 1 ? "completed" : ""}`}></div>

        <div className={`step ${step >= 2 ? "active" : ""}`}>
          <div className="step-circle">
            {step > 2 ? (
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="17"
                height="17"
                viewBox="0 0 24 24"
                fill="none"
              >
                <path
                  d="M20 6L9 17L4 12"
                  stroke="#FFFEFF"
                  stroke-width="2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                />
              </svg>
            ) : (
              "2"
            )}
          </div>
        </div>

        <div className={`step-line ${step > 2 ? "completed" : ""}`}></div>

        <div className={`step ${step >= 3 ? "active" : ""}`}>
          <div className="step-circle">3</div>
        </div>
      </div>
      <form onSubmit={handleSubmit}>
        <div key={step} className="step-content">
          {step === 1 ? (
            <>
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

              <div
                className={`form-group ${
                  passwordConfirmation && password !== passwordConfirmation
                    ? "has-error"
                    : ""
                }`}
              >
                <label htmlFor="passwordConfirmation">
                  Şifrəni təsdiqləyin:
                </label>
                <input
                  id="passwordConfirmation"
                  type="password"
                  value={passwordConfirmation}
                  onChange={(e) => setPasswordConfirmation(e.target.value)}
                  placeholder="Şifrə"
                />
                <p className="error">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                  >
                    <path
                      d="M12 8V12M12 16H12.01M22 12C22 17.5228 17.5228 22 12 22C6.47715 22 2 17.5228 2 12C2 6.47715 6.47715 2 12 2C17.5228 2 22 6.47715 22 12Z"
                      stroke="#dc2626"
                      stroke-width="2"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                    />
                  </svg>
                  {error}
                </p>
              </div>
            </>
          ) : step === 2 ? (
            <>
              {" "}
              <div className="form-group">
                <label htmlFor="name">Ad:</label>
                <input
                  id="name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ad"
                />
              </div>{" "}
              <div className="form-group">
                <label htmlFor="surname">Soyad:</label>
                <input
                  id="surname"
                  type="text"
                  value={surname}
                  onChange={(e) => setSurname(e.target.value)}
                  placeholder="Soyad"
                />
              </div>
              <div className="form-group">
                <label htmlFor="patronymic">Ata adı:</label>
                <input
                  id="patronymic"
                  type="text"
                  value={patronymic}
                  onChange={(e) => setPatronymic(e.target.value)}
                  placeholder="Ata adı"
                />
                <p className="error">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                  >
                    <path
                      d="M12 8V12M12 16H12.01M22 12C22 17.5228 17.5228 22 12 22C6.47715 22 2 17.5228 2 12C2 6.47715 6.47715 2 12 2C17.5228 2 22 6.47715 22 12Z"
                      stroke="#dc2626"
                      stroke-width="2"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                    />
                  </svg>
                  {error}
                </p>
              </div>
            </>
          ) : (
            <>
              <div className="form-group">
                <label htmlFor="FINcode">Fin kod:</label>
                <input
                  id="FINcode"
                  type="text"
                  value={FINcode}
                  onChange={(e) => setFINcode(e.target.value)}
                  placeholder="XXXXXX"
                />
              </div>
              <div className="form-group">
                <label htmlFor="position">Vəzifə:</label>

                <Select
                  components={{
                    Placeholder: CustomPlaceholder,
                  }}
                  className="position-select"
                  inputId="position"
                  name="position"
                  styles={{
                    container: (base) => ({
                      ...base,
                      width: "100%",
                        height:"43px",
                    }),

                    control: (base, state) => ({
                      ...base,
                      borderColor: state.isFocused ? "#33375b" : "#f0f0f0",
                      boxShadow: "none",
                      "&:hover": {
                        borderColor: "#2e3253",
                      },
                    }),
                    clearIndicator: (base) => ({
                      ...base,
                      color: "#33375b",
                    }),
                    indicatorSeparator: () => ({
                      display: "none",
                    }),
                    valueContainer: (base) => ({
                      ...base,
                    
                    }),
                    option: (base, state) => ({
                      ...base,
                      textAlign: "left",
                      fontSize: "15px",
                      padding: "8px 12px",
                      color: "#525252",
                      backgroundColor: "#fff",

                      transition:
                        "background-color 0.2s ease, border-color 0.2s ease",

                      "&:hover": {
                        backgroundColor: "#f5f5f5",
                      },
                    }),
                    input: (base) => ({
                      ...base,
                      fontSize: "14px",
                      color: "#030303",
                    }),
                    singleValue: (base) => ({
                      ...base,
                      fontSize: "14px",
                      margin: 0,
                      textAlign: "left",
                      color: "#030303",
                    }),
                    dropdownIndicator: (base) => ({
                      ...base,
                      color: "#33375b",

                      "&:hover": {
                        color: "#2e3253",
                      },
                    }),
                    placeholder: (base) => ({
                      ...base,
                      textAlign: "left",
                      fontSize: 14,
                      pointerEvents: "none",
                    }),
                    noOptionsMessage: (base) => ({
                      ...base,
                      fontSize: "15px",
                    }),
                  }}
                  options={positionOptions}
                  value={
                    positionOptions.find(
                      (option) => option.value === Number(positionId),
                    ) || null
                  }
                  onChange={(selected) => {
                    setPositionId(selected?.value || "");
                  }}
                  isSearchable
                  isClearable
                  noOptionsMessage={() => "Vəzifə tapılmadı"}
                />
              </div>
              <div className="form-group">
                <label htmlFor="phone">Nömrə:</label>
                <input
                  id="phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Nömrə"
                />
                <p className="error">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                  >
                    <path
                      d="M12 8V12M12 16H12.01M22 12C22 17.5228 17.5228 22 12 22C6.47715 22 2 17.5228 2 12C2 6.47715 6.47715 2 12 2C17.5228 2 22 6.47715 22 12Z"
                      stroke="#dc2626"
                      stroke-width="2"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                    />
                  </svg>
                  {error}
                </p>
              </div>
            </>
          )}
        </div>
        <div className="form-buttons">
          {step > 1 && (
            <button
              className="btn"
              type="button"
              onClick={() => setStep(step - 1)}
            >
              Geriyə
            </button>
          )}

          <button className="sbmt" type="submit">
            Davam et
          </button>
        </div>
      </form>
    </>
  );
}

export default RegisterForm;
