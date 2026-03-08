import React, { useEffect, useRef, useState } from "react";
import * as faceapi from "face-api.js";
import "./styling/faceposedetection.css";

const MODEL_URL = import.meta.env.BASE_URL + "models";

export default function FacePoseDetectionMode() {

  const videoRef = useRef(null);

  const [initialized, setInitialized] = useState(false);

  const [username, setUsername] = useState(
    localStorage.getItem("username") || ""
  );

  const [expression, setExpression] = useState(
    localStorage.getItem("lastExpression") || ""
  );

  const [expressionConfidence, setExpressionConfidence] = useState(null);

  const [ageGender, setAgeGender] = useState({
    age:null,
    gender:null
  });

  const [welcomeMessage, setWelcomeMessage] = useState("");

  const [inputName, setInputName] = useState("");

  const [editingName, setEditingName] = useState(false);


  /* ================= Models ================= */

  useEffect(()=>{

    async function loadModels(){

      try{

        await Promise.all([

          faceapi.nets.tinyFaceDetector.loadFromUri(`${MODEL_URL}/tiny_face_detector_model-weights_manifest.json`),

          faceapi.nets.faceLandmark68Net.loadFromUri(`${MODEL_URL}/face_landmark_68_model-weights_manifest.json`),

          faceapi.nets.faceExpressionNet.loadFromUri(`${MODEL_URL}/face_expression_model-weights_manifest.json`),

          faceapi.nets.ageGenderNet.loadFromUri(`${MODEL_URL}/age_gender_model-weights_manifest.json`),

          faceapi.nets.faceRecognitionNet.loadFromUri(`${MODEL_URL}/face_recognition_model-weights_manifest.json`),

        ]);

        setInitialized(true);

      }catch(err){

        console.error("Model loading error",err);

      }

    }

    loadModels();

  },[]);


  /* ================= Webcam ================= */

  useEffect(()=>{

    if(!initialized) return;

    let stream;

    async function startVideo(){

      try{

        stream = await navigator.mediaDevices.getUserMedia({video:{}});

        if(videoRef.current){

          videoRef.current.srcObject = stream;

        }

      }catch(err){

        console.error("Webcam error",err);

      }

    }

    startVideo();

    return ()=>{

      if(stream){

        stream.getTracks().forEach(track=>track.stop());

      }

    };

  },[initialized]);


  /* ================= Detection Loop ================= */

  useEffect(()=>{

    if(!initialized || !videoRef.current) return;

    const video = videoRef.current;

    const detectFace = async ()=>{

      try{

        const detection = await faceapi
        .detectSingleFace(video,new faceapi.TinyFaceDetectorOptions({inputSize:160}))
        .withFaceLandmarks()
        .withFaceExpressions()
        .withAgeAndGender();

        if(detection){

          const expressions = detection.expressions;

          const dominant = Object.entries(expressions)
          .reduce((max,curr)=>curr[1]>max[1]?curr:max,["neutral",0]);

          const exp = dominant[0];
          const conf = dominant[1];

          setExpression(exp);

          setExpressionConfidence((conf*100).toFixed(1));

          let age = detection.age;

          if(detection.gender==="male") age = Math.max(0,age-6);

          setAgeGender({

            age:age.toFixed(1),
            gender:detection.gender

          });

          if(username){

            localStorage.setItem("lastExpression",exp);

            setWelcomeMessage(
              `Welcome back, ${username}! You look ${exp} today.`
            );

          }

        }else{

          setExpression("");
          setExpressionConfidence(null);

          setAgeGender({age:null,gender:null});

        }

      }catch(err){

        console.error("Detection error",err);

      }

    };

    const interval = setInterval(detectFace,1500);

    return ()=>clearInterval(interval);

  },[initialized,username]);


  /* ================= Name Handler ================= */

  const handleNameSubmit = (e)=>{

    e.preventDefault();

    const name = inputName.trim();

    if(!name) return;

    localStorage.setItem("username",name);

    setUsername(name);

    setWelcomeMessage(`Hello, ${name}! Nice to meet you.`);

    setEditingName(false);

  };

  const handleChangeName = ()=>{

    setEditingName(true);

    setInputName(username);

  };


  /* ================= UI ================= */

  return(

    <div className="fp-container">

      <video
        ref={videoRef}
        autoPlay
        muted
        playsInline
        width="360"
        height="280"
        className="fp-video"
      />

      {!username || editingName ?(

        <form
          onSubmit={handleNameSubmit}
          className="fp-form"
        >

          <label className="fp-label">
            Enter your name:
          </label>

          <input
            type="text"
            value={inputName}
            onChange={(e)=>setInputName(e.target.value)}
            className="fp-input"
            required
          />

          <button
            type="submit"
            className="fp-button"
          >
            Submit
          </button>

        </form>

      ):(

        <div className="fp-info">

          <h2 className="fp-welcome">
            {welcomeMessage}
          </h2>

          <button
            onClick={handleChangeName}
            className="fp-edit"
          >
            ✏️
          </button>

          {expression &&(

            <p className="fp-text">

              Emotion: <strong>{expression}</strong>

              {expressionConfidence &&
              <span> ({expressionConfidence}%)</span>}

            </p>

          )}

          {ageGender.age &&(

            <p className="fp-text">

              Age: <strong>{ageGender.age}</strong>,
              Gender: <strong>{ageGender.gender}</strong>

            </p>

          )}

        </div>

      )}

    </div>

  );

}