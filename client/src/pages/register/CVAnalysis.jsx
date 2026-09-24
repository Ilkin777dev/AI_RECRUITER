import React from "react";
import { useState, useRef } from "react";
function CVAnalysis({ onNext }) {
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploadedUrl, setUploadedUrl] = useState("");
  const [step, setStep] = useState("cvUpload");
  const [cvUrl, setCvUrl] = useState("");
  //   skills
  const [softskills, setSoftskills] = useState([
    "Məntiqi düşünmə",
    "Komanda işi",
  ]);
  const [tecnichalskills, setTechnicalskills] = useState(["React", "SQL"]);
  const [suitablepositions, setSuitablepositions] = useState([
    "Developer",
    "Analitik",
  ]);

  const fileInputRef = useRef(null);
  const handleFileChange = (event) => {
    const file = event.target.files[0];
    if (file) {
      setSelectedFile(file);
      setCvUrl("");
    }
  };
  const handleChooseFile = () => {
    fileInputRef.current.click();
  };
  const handleUrlUpload = () => {
    const url = cvUrl.trim();

    if (!url) return;

    setUploadedUrl(url);
  };
  const handleUrlChange = (event) => {
    setCvUrl(event.target.value);
    if (event.target.value) {
      setSelectedFile(null);
    }
  };
  return (
    <>
      {step === "cvUpload" ? (
        <>
          <div className="register-form-title">
            <h2>CV-nizi yükləyin</h2>
            <p>
              Süni intellekt bacarıqlarınızı, iş təcrübənizi və digər
              məlumatlarınızı avtomatik müəyyən edəcək.
            </p>
          </div>
          <div className="cv-analysis">
            <div className="cv-section">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="48"
                height="48"
                viewBox="0 0 48 48"
                fill="none"
              >
                <path
                  d="M28 4.53906V12.8001C28 13.9202 28 14.4803 28.218 14.9081C28.4097 15.2844 28.7157 15.5904 29.092 15.7822C29.5198 16.0001 30.0799 16.0001 31.2 16.0001H39.4611M32 26H16M32 34H16M20 18H16M28 4H17.6C14.2397 4 12.5595 4 11.2761 4.65396C10.1471 5.2292 9.2292 6.14708 8.65396 7.27606C8 8.55953 8 10.2397 8 13.6V34.4C8 37.7603 8 39.4405 8.65396 40.7239C9.2292 41.8529 10.1471 42.7708 11.2761 43.346C12.5595 44 14.2397 44 17.6 44H30.4C33.7603 44 35.4405 44 36.7239 43.346C37.8529 42.7708 38.7708 41.8529 39.346 40.7239C40 39.4405 40 37.7603 40 34.4V16L28 4Z"
                  stroke="#221F21"
                  stroke-width="3"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                />
              </svg>
              <div className="cv-section-content">
                <p>CV-nizi buraya sürüşdürün və ya seçmək üçün klikləyin</p>
                <span>PDF, DOC, DOCX — maksimum 10 MB</span>
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.doc,.docx"
                onChange={handleFileChange}
                style={{ display: "none" }}
              />{" "}
              <div>
                {" "}
                <button type="button" onClick={handleChooseFile}>
                  {" "}
                  Fayl seçin{" "}
                </button>{" "}
                <p className="selected-file">
                  {selectedFile && (
                    <>
                      Seçilmiş fayl: <strong>{selectedFile.name}</strong>
                    </>
                  )}
                </p>
              </div>
            </div>
            <div className="url-section">
              {" "}
              <label htmlFor="cv-url">Və ya URL-dən yükləyin</label>{" "}
              <div className="url-input-wrapper">
                {" "}
                <input
                  id="cv-url"
                  type="url"
                  value={cvUrl}
                  onChange={handleUrlChange}
                  placeholder="Faylın URL-ni daxil edin"
                />{" "}
                <div className="url-input-wrapper-btn">
                  <button onClick={handleUrlUpload} type="button">
                    Yüklə
                  </button>{" "}
                </div>
              </div>{" "}
            </div>
          </div>
          <div className="form-buttons">
            <button className="btn" type="button">
              Ləğv et
            </button>

            <button
              onClick={() => setStep("cvAnalysis")}
              disabled={!selectedFile && !uploadedUrl}
              className={
                !selectedFile && !uploadedUrl ? "disabled-btn" : "sbmt"
              }
              type="button"
            >
              CV-mi təhlil et
            </button>
          </div>
        </>
      ) : (
        <>
          {" "}
          <div className="register-form-title">
            <h2>CV təhlili tamamlandı</h2>
            <p>
              CV-niz uğurla təhlil edildi. Aşağıdakı məlumatlar CV-nizdən
              avtomatik müəyyən edildi.
            </p>
          </div>
          <div className="cv-analysis">
            <div className="skills">
              <div>
                {" "}
                <p>
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="16"
                    height="16"
                    viewBox="0 0 16 16"
                    fill="none"
                  >
                    <path
                      d="M14 14L11.1 11.1M7.33333 4C9.17428 4 10.6667 5.49238 10.6667 7.33333M12.6667 7.33333C12.6667 10.2789 10.2789 12.6667 7.33333 12.6667C4.38781 12.6667 2 10.2789 2 7.33333C2 4.38781 4.38781 2 7.33333 2C10.2789 2 12.6667 4.38781 12.6667 7.33333Z"
                      stroke="#225AD6"
                      stroke-width="1.5"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                    />
                  </svg>{" "}
                  Texniki bacarıqlar
                </p>
                <div className="technical-skills">
                  {" "}
                  {tecnichalskills.map((item, index) => {
                    return <span>{item} </span>;
                  })}
                </div>
              </div>
              <div>
                <p>
                  {" "}
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="16"
                    height="16"
                    viewBox="0 0 16 16"
                    fill="none"
                  >
                    <path
                      d="M7.38272 1.75531C7.59605 1.19265 8.40338 1.19265 8.61738 1.75531L9.99738 5.57798C10.0455 5.7025 10.1303 5.8095 10.2405 5.88484C10.3507 5.96019 10.4812 6.00033 10.6147 5.99998H14.0061C14.6327 5.99998 14.9061 6.77998 14.4134 7.16198L12.0001 9.33331C11.8921 9.41655 11.8132 9.53177 11.7747 9.66251C11.7361 9.79325 11.7399 9.93283 11.7854 10.0613L12.6667 13.7966C12.8814 14.3966 12.1867 14.912 11.6614 14.5426L8.38338 12.4626C8.27113 12.3838 8.13726 12.3414 8.00005 12.3414C7.86284 12.3414 7.72898 12.3838 7.61672 12.4626L4.33872 14.5426C3.81405 14.912 3.11872 14.396 3.33338 13.7966L4.21472 10.0613C4.26023 9.93283 4.26397 9.79325 4.22542 9.66251C4.18687 9.53177 4.10799 9.41655 4.00005 9.33331L1.58672 7.16198C1.09338 6.77998 1.36805 5.99998 1.99338 5.99998H5.38472C5.51822 6.00033 5.6487 5.96019 5.75892 5.88484C5.86913 5.8095 5.95391 5.7025 6.00205 5.57798L7.38272 1.75531Z"
                      stroke="#C56C05"
                      stroke-width="1.5"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                    />
                  </svg>{" "}
                  Yumşaq bacarıqlar
                </p>
                <div className="soft-skills">
                  {" "}
                  {softskills.map((item, index) => {
                    return <span>{item} </span>;
                  })}
                </div>
              </div>
              <div>
                {" "}
                <p>
                  {" "}
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="16"
                    height="16"
                    viewBox="0 0 16 16"
                    fill="none"
                  >
                    <path
                      d="M6.66658 1.33331H9.33325C9.68687 1.33331 10.026 1.47379 10.2761 1.72384C10.5261 1.97389 10.6666 2.31302 10.6666 2.66665V3.99998H13.3333C13.6869 3.99998 14.026 4.14046 14.2761 4.3905C14.5261 4.64055 14.6666 4.97969 14.6666 5.33331V9.01998C14.2814 8.66665 13.8275 8.39658 13.3333 8.22665V5.33331H2.66659V12.6666H8.05325C8.13325 13.1466 8.29992 13.5933 8.53325 14H2.66659C2.31296 14 1.97382 13.8595 1.72378 13.6095C1.47373 13.3594 1.33325 13.0203 1.33325 12.6666V5.33331C1.33325 4.97969 1.47373 4.64055 1.72378 4.3905C1.97382 4.14046 2.31296 3.99998 2.66659 3.99998H5.33325V2.66665C5.33325 2.31302 5.47373 1.97389 5.72378 1.72384C5.97382 1.47379 6.31296 1.33331 6.66658 1.33331ZM9.33325 3.99998V2.66665H6.66658V3.99998H9.33325ZM9.33325 11.3333H11.3333V9.33331H12.6666V11.3333H14.6666V12.6666H12.6666V14.6666H11.3333V12.6666H9.33325V11.3333Z"
                      fill="#149443"
                    />
                  </svg>
                  Uyğun vəzifələr
                </p>
                <div className="suitable-positions">
                  {" "}
                  {suitablepositions.map((item, index) => {
                    return <span>{item} </span>;
                  })}
                </div>
              </div>
            </div>
            <div className="add-skills">
              <p>
                <span className="icon">
                  {" "}
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="12"
                    height="12"
                    viewBox="0 0 12 12"
                    fill="none"
                  >
                    <g clip-path="url(#clip0_2516_892)">
                      <path
                        d="M7.5 4.5L4.5 7.5M4.5 4.5L7.5 7.5M11 6C11 8.76142 8.76142 11 6 11C3.23858 11 1 8.76142 1 6C1 3.23858 3.23858 1 6 1C8.76142 1 11 3.23858 11 6Z"
                        stroke="#FFFEFF"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                      />
                    </g>
                    <defs>
                      <clipPath id="clip0_2516_892">
                        <rect width="12" height="12" fill="white" />
                      </clipPath>
                    </defs>
                  </svg>
                </span>
                Nəticə tam uyğun deyil? Çatışmayan bacarıq və ya məlumatları
                daxil edin...
              </p>
              <textarea
                id="skills"
                placeholder="Çatışmayan bacarıq və ya məlumatları daxil edin..."
                rows="3"
              />
            </div>
          </div>
          <div className="form-buttons">
            <button onClick={onNext} className="sbmt" type="button">
              Təsdiq et
            </button>
          </div>
        </>
      )}
    </>
  );
}

export default CVAnalysis;
