import React, { useEffect, useRef, useState } from "react";
import * as faceapi from "face-api.js";

// Production-safe model path
const MODEL_URL = import.meta.env.BASE_URL + "models";

export default function FacePoseDetectionMode() {
  const videoRef = useRef(null);
  const [initialized, setInitialized] = useState(false);
  const [username, setUsername] = useState(localStorage.getItem("username") || "");
  const [expression, setExpression] = useState(localStorage.getItem("lastExpression") || "");
  const [expressionConfidence, setExpressionConfidence] = useState(null);
  const [ageGender, setAgeGender] = useState({ age: null, gender: null });
  const [welcomeMessage, setWelcomeMessage] = useState("");
  const [inputName, setInputName] = useState("");
  const [editingName, setEditingName] = useState(false);

  // Load face-api.js models
  useEffect(() => {
    async function loadModels() {
      try {
        await Promise.all([
          faceapi.nets.tinyFaceDetector.loadFromUri(`${MODEL_URL}/tiny_face_detector_model-weights_manifest.json`),
          faceapi.nets.faceLandmark68Net.loadFromUri(`${MODEL_URL}/face_landmark_68_model-weights_manifest.json`),
          faceapi.nets.faceExpressionNet.loadFromUri(`${MODEL_URL}/face_expression_model-weights_manifest.json`),
          faceapi.nets.ageGenderNet.loadFromUri(`${MODEL_URL}/age_gender_model-weights_manifest.json`),
          faceapi.nets.faceRecognitionNet.loadFromUri(`${MODEL_URL}/face_recognition_model-weights_manifest.json`),
        ]);
        setInitialized(true);
        console.log("All models loaded");
      } catch (error) {
        console.error("Error loading models", error);
      }
    }
    loadModels();
  }, []);

  // Start webcam
  useEffect(() => {
    if (!initialized) return;
    let stream;

    async function startVideo() {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: {} });
        if (videoRef.current) videoRef.current.srcObject = stream;
      } catch (err) {
        console.error("Error accessing webcam:", err);
      }
    }
    startVideo();

    // Cleanup: stop webcam on unmount
    return () => {
      if (stream) {
        stream.getTracks().forEach((track) => track.stop());
      }
      if (videoRef.current && videoRef.current.srcObject) {
        videoRef.current.srcObject.getTracks().forEach((track) => track.stop());
        videoRef.current.srcObject = null;
      }
    };
  }, [initialized]);

  // Face detection loop
  useEffect(() => {
    if (!initialized || !videoRef.current) return;

    const video = videoRef.current;
    let intervalId;

    const detectFace = async () => {
      if (video.paused || video.ended) return;

      try {
        const detection = await faceapi
          .detectSingleFace(video, new faceapi.TinyFaceDetectorOptions({ inputSize: 160 }))
          .withFaceLandmarks()
          .withFaceExpressions()
          .withAgeAndGender();

        if (detection) {
          const expressions = detection.expressions;
          const dominantEntry = Object.entries(expressions).reduce(
            (max, curr) => (curr[1] > max[1] ? curr : max),
            ["neutral", 0]
          );

          const dominantExpression = dominantEntry[0];
          const confidence = dominantEntry[1];

          setExpression(dominantExpression);
          setExpressionConfidence((confidence * 100).toFixed(1));

          let detectedAge = detection.age;
          if (detection.gender === "male") detectedAge = Math.max(0, detectedAge - 6);
          setAgeGender({ age: detectedAge.toFixed(1), gender: detection.gender });

          if (username) {
            localStorage.setItem("lastExpression", dominantExpression);
            setWelcomeMessage(`Welcome back, ${username}! You look ${dominantExpression} today.`);
          }
        } else {
          setExpression("");
          setExpressionConfidence(null);
          setAgeGender({ age: null, gender: null });
        }
      } catch (err) {
        console.error("Detection error:", err);
      }
    };

    detectFace();
    intervalId = setInterval(detectFace, 1500);

    // Cleanup: clear interval on unmount
    return () => clearInterval(intervalId);
  }, [initialized, username]);

  const handleNameSubmit = (e) => {
    e.preventDefault();
    const trimmedName = inputName.trim();
    if (!trimmedName) return;
    localStorage.setItem("username", trimmedName);
    setUsername(trimmedName);
    setWelcomeMessage(`Hello, ${trimmedName}! Nice to meet you.`);
    setEditingName(false);
  };

  const handleChangeName = () => {
    setEditingName(true);
    setInputName(username);
  };

  return (
    <div className="flex flex-col items-center p-4">
      <video
        ref={videoRef}
        autoPlay
        muted
        playsInline
        width="360"
        height="280"
        className="border rounded-md"
      />

      {!username || editingName ? (
        <form onSubmit={handleNameSubmit} className="mt-4">
          <label htmlFor="nameInput" className="block mb-1 font-semibold">
            Enter your name:
          </label>
          <input
            id="nameInput"
            type="text"
            value={inputName}
            onChange={(e) => setInputName(e.target.value)}
            className="border rounded px-2 py-1 mr-2"
            required
            autoFocus
          />
          <button
            type="submit"
            className="bg-blue-600 text-white px-3 py-1 rounded hover:bg-blue-700"
          >
            Submit
          </button>
        </form>
      ) : (
        <div className="mt-4 text-center relative max-w-sm">
          <h2 className="text-xl font-semibold">{welcomeMessage}</h2>
          <button
            onClick={handleChangeName}
            title="Change Name"
            className="absolute top-0 right-0 text-blue-500 hover:text-blue-700 focus:outline-none"
            style={{ fontSize: "0.8rem" }}
          >
            ✏️
          </button>

          {expression && (
            <p className="mt-2">
              Emotion: <strong>{expression}</strong>{" "}
              {expressionConfidence && <span>({expressionConfidence}%)</span>}
            </p>
          )}

          {ageGender.age !== null && ageGender.gender && (
            <p>
              Age: <strong>{ageGender.age}</strong>, Gender: <strong>{ageGender.gender}</strong>
            </p>
          )}
        </div>
      )}
    </div>
  );
}
