import { useState, useEffect } from "react";

import logo from "../assets/images/logo.png";
import logo_blue from "../assets/images/logo_recolor.png";
import RegisterForm from "./register/RegisterForm";
import CVAnalysis from "./register/CVAnalysis";
import EmailVerification from "./register/EmailVerification";
function Register() {
  const [pageStep, setPageStep] = useState("cv");

  const [isVerify, setIsVerify] = useState(false);

  return (
    <div className=" default-page">
      <div className=" default-content">
        <div className=" default-top">
          <div className="default-top-left">
            <img src={logo} alt="logo" /> LOGO
          </div>
        </div>

        <div className=" default-center">
          <div className="default-register-content">
            <div className="default-top-left">
              <img src={logo_blue} alt="logo" /> LOGO
            </div>
            {pageStep === "cv" ? (
              <CVAnalysis onNext={() => setPageStep("register")} />
            ) : pageStep === "register" ? (
              <RegisterForm />
            ) : (
              <EmailVerification />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Register;
