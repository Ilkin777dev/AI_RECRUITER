import React from "react";
import { useState } from "react";
function EmailVerification() {
  const [verifyStep, setVerifyStep] = useState(1);
  return (
    <>
      {verifyStep === 1 ? (
        <div className="verify">
          <div className="verify-title">
            {" "}
            <h3>E-poçtunuzu təsdiqləyin</h3>
            <p>
              Təsdiq kodunu{" "}
              <a
                href="https://mail.google.com"
                target="_blank"
                rel="noreferrer"
              >
                user@gmail.com
              </a>{" "}
              ünvanına göndərdik.
            </p>
          </div>

          <div className="form-buttons">
            <button
              className="btn"
              type="button"
              onClick={() => setIsVerify(false)}
            >
              Geriyə
            </button>

            <button
              className="sbmt"
              type="button"
              onClick={() => setVerifyStep(2)}
            >
              E-poçtanızı dəyişin
            </button>
          </div>
        </div>
      ) : verifyStep === 2 ? (
        <div className="register-form">
          {" "}
          <div className="register-form-title">
            <h2>E-poçtanızı dəyişin</h2>
            <p>
              Yeni e-poçt ünvanınızı daxil edin. Dəyişiklikdən sonra təsdiqləmə
              kodu yeni ünvanınıza göndəriləcək.
            </p>
          </div>
          <form>
            <div className="form-group">
              <label htmlFor="currentEmail">Mövcud E-poçt:</label>
              <input
                id="currentEmail"
                type="currentEmail"
                onChange={(e) => setEmail(e.target.value)}
                placeholder="user@gmail.com"
              />
            </div>

            <div className="form-group">
              <label htmlFor="password">Yeni E-poçt:</label>
              <input
                id="newEmail"
                type="newEmail"
                onChange={(e) => setEmail(e.target.value)}
                placeholder="user@gmail.com"
              />
            </div>
            <div className=" form-buttons">
              <button
                className="sbmt"
                type="button"
                onClick={() => setVerifyStep(3)}
              >
                Qeydiyyatdan keç
              </button>
            </div>
          </form>
        </div>
      ) : (
        <div className="verify">
          {" "}
          <div className="verify-title">
            {" "}
            <h3>Qeydiyyatınız tamamlandı</h3>
            <p>Davam etmək üçün hesabınıza daxil olun.</p>
          </div>
          <div className=" form-buttons">
            <button className="sbmt" onClick={() => navigate("/login")}>
              Daxil ol
            </button>
          </div>
        </div>
      )}
    </>
  );
}

export default EmailVerification;
