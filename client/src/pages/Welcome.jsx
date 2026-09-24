import React from "react";
import { useNavigate } from "react-router-dom";
import logo from "../assets/images/logo.png";
function Welcome() {
  const navigate = useNavigate();
  return (
    <div className="default-page">
      <div className="default-content">
        <div className="default-top">
          <div className="default-top-left ">
            <img src={logo} alt="logo" /> LOGO
          </div>

          <div className="welcome-btn">
            <button onClick={() => navigate("/register")}>Qeydiyyat</button>
          </div>
        </div>

        <div className=" default-center">
          <div className="welcome-content">
            {" "}
            <h1>
              AI <span>Müsahibə</span>
            </h1>
            <p>
              Platformamız ənənəvi HR proseslərini avtomatlaşdıran və
              sürətləndirən innovativ süni intellekt həllidir. Sistem
              namizədlərlə insan amilindən asılı olmayan, obyektiv və interaktiv
              müsahibə seansları keçirir. Cavabları sadəcə açar sözlərə görə
              deyil, dərin məntiqi və texniki kontekstə əsasən təhlil edərək
              namizədin vakansiyaya nə dərəcədə uyğun olduğunu dəqiqliklə
              müəyyən edir. <br />
              <br />
              AI müsahibə zamanı namizədin verdiyi cavabların dərinliyinə əsasən
              növbəti sualları formalaşdırır. Bu yanaşma əzbərlənmiş və şablon
              cavabların qarşısını alır, namizədin real bilik və bacarıqlarını
              üzə çıxarır. <br />
              <br /> Müsahibədə iştirak etmək üçün zəhmət olmasa Qeydiyyatdan
              keçin və “İmtahana başla” düyməsinə klikləyin.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Welcome;
