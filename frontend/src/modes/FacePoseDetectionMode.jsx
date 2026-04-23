import React, { useEffect, useRef, useState } from "react";
import * as faceapi from "face-api.js";
import "./styling/faceposedetection.css";

const MODEL_URL =
  import.meta.env.BASE_URL + "models";

export default function FacePoseDetectionMode() {
  const videoRef = useRef(null);

  const [initialized, setInitialized] =
    useState(false);
  const [loading, setLoading] =
    useState(true);

  const [username, setUsername] = useState(
    localStorage.getItem("username") || ""
  );

  const [inputName, setInputName] =
    useState("");
  const [editingName, setEditingName] =
    useState(false);

  const [welcomeMessage, setWelcomeMessage] =
    useState("");

  const [expression, setExpression] =
    useState(
      localStorage.getItem(
        "lastExpression"
      ) || ""
    );

  const [
    expressionConfidence,
    setExpressionConfidence
  ] = useState(null);

  const [ageGender, setAgeGender] =
    useState({
      age: null,
      gender: null
    });

  const [faceDetected, setFaceDetected] =
    useState(false);

  /* ---------------- MODELS ---------------- */
  useEffect(() => {
    const loadModels = async () => {
      try {
        await Promise.all([
          faceapi.nets.tinyFaceDetector.loadFromUri(
            MODEL_URL
          ),
          faceapi.nets.faceLandmark68Net.loadFromUri(
            MODEL_URL
          ),
          faceapi.nets.faceExpressionNet.loadFromUri(
            MODEL_URL
          ),
          faceapi.nets.ageGenderNet.loadFromUri(
            MODEL_URL
          )
        ]);

        setInitialized(true);
      } catch (error) {
        console.error(
          "Model load error:",
          error
        );
      } finally {
        setLoading(false);
      }
    };

    loadModels();
  }, []);

  /* ---------------- CAMERA ---------------- */
  useEffect(() => {
    if (!initialized) return;

    let stream;

    const startCamera = async () => {
      try {
        stream =
          await navigator.mediaDevices.getUserMedia(
            {
              video: {
                facingMode: "user"
              }
            }
          );

        if (videoRef.current) {
          videoRef.current.srcObject =
            stream;
        }
      } catch (error) {
        console.error(
          "Camera error:",
          error
        );
      }
    };

    startCamera();

    return () => {
      if (stream) {
        stream
          .getTracks()
          .forEach((track) =>
            track.stop()
          );
      }
    };
  }, [initialized]);

  /* ---------------- DETECTION ---------------- */
  useEffect(() => {
    if (!initialized) return;

    const detect = async () => {
      if (
        !videoRef.current ||
        videoRef.current.readyState < 2
      ) {
        return;
      }

      try {
        const result = await faceapi
          .detectSingleFace(
            videoRef.current,
            new faceapi.TinyFaceDetectorOptions(
              {
                inputSize: 224,
                scoreThreshold: 0.5
              }
            )
          )
          .withFaceLandmarks()
          .withFaceExpressions()
          .withAgeAndGender();

        if (result) {
          setFaceDetected(true);

          const dominant =
            Object.entries(
              result.expressions
            ).reduce((a, b) =>
              b[1] > a[1] ? b : a
            );

          const exp = dominant[0];

          const conf = (
            dominant[1] * 100
          ).toFixed(1);

          /* ✅ AGE - 10 FIX */
          const adjustedAge =
            Math.max(
              0,
              Math.round(
                result.age - 10
              )
            );

          setExpression(exp);
          setExpressionConfidence(
            conf
          );

          setAgeGender({
            age: adjustedAge,
            gender:
              result.gender
          });

          localStorage.setItem(
            "lastExpression",
            exp
          );

          if (username) {
            setWelcomeMessage(
              `Welcome back, ${username}`
            );
          }
        } else {
          setFaceDetected(false);

          setAgeGender({
            age: null,
            gender: null
          });
        }
      } catch (error) {
        console.error(
          "Detection error:",
          error
        );
      }
    };

    const interval =
      setInterval(detect, 1200);

    return () =>
      clearInterval(interval);
  }, [initialized, username]);

  /* ---------------- NAME ---------------- */
  const handleNameSubmit = (e) => {
    e.preventDefault();

    const name = inputName.trim();

    if (!name) return;

    localStorage.setItem(
      "username",
      name
    );

    setUsername(name);
    setEditingName(false);

    setWelcomeMessage(
      `Hello, ${name}`
    );
  };

  const emojiMap = {
    happy: "😊",
    sad: "😔",
    angry: "😠",
    surprised: "😲",
    fearful: "😨",
    disgusted: "🤢",
    neutral: "😐"
  };

  /* ---------------- UI ---------------- */
  return (
    <div className="fp-container">
      <div className="fp-glass">
        <h2 className="fp-title">
          ✨ Face AI Detection
        </h2>

        <div className="fp-camera-wrap">
          <video
            ref={videoRef}
            autoPlay
            muted
            playsInline
            className="fp-video"
          />

          <div
            className={`fp-scan ${
              faceDetected
                ? "active"
                : ""
            }`}
          ></div>

          {loading && (
            <div className="fp-overlay">
              Loading AI Models...
            </div>
          )}
        </div>

        {!username || editingName ? (
          <form
            onSubmit={
              handleNameSubmit
            }
            className="fp-form"
          >
            <label className="fp-label">
              Enter your name
            </label>

            <input
              type="text"
              value={inputName}
              onChange={(e) =>
                setInputName(
                  e.target.value
                )
              }
              className="fp-input"
              placeholder="Your name"
              required
            />

            <button
              type="submit"
              className="fp-btn"
            >
              Save
            </button>
          </form>
        ) : (
          <div className="fp-card">
            <div className="fp-head">
              <div>
                <h3 className="fp-name">
                  {
                    welcomeMessage
                  }
                </h3>

                <p className="fp-sub">
                  Live Analysis
                </p>
              </div>

              <button
                className="fp-edit"
                onClick={() =>
                  setEditingName(
                    true
                  )
                }
              >
                ✏️
              </button>
            </div>

            <div className="fp-grid">
              <div className="fp-box">
                <span className="fp-icon">
                  {emojiMap[
                    expression
                  ] || "🙂"}
                </span>

                <p>Emotion</p>

                <strong>
                  {expression ||
                    "Waiting"}
                </strong>

                {expressionConfidence && (
                  <small>
                    {
                      expressionConfidence
                    }
                    %
                  </small>
                )}
              </div>

              <div className="fp-box">
                <span className="fp-icon">
                  🎂
                </span>

                <p>Age</p>

                <strong>
                  {ageGender.age ??
                    "--"}
                </strong>
              </div>

              <div className="fp-box">
                <span className="fp-icon">
                  🧑
                </span>

                <p>Gender</p>

                <strong>
                  {ageGender.gender ||
                    "--"}
                </strong>
              </div>

              <div className="fp-box">
                <span className="fp-icon">
                  {faceDetected
                    ? "🟢"
                    : "⚪"}
                </span>

                <p>Status</p>

                <strong>
                  {faceDetected
                    ? "Detected"
                    : "Searching"}
                </strong>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}