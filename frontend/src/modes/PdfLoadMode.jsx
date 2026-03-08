import React, { useState, useEffect, useMemo, useRef } from "react";
import * as pdfjsLib from "pdfjs-dist";
import { GlobalWorkerOptions } from "pdfjs-dist";
import "./styling/pdfloadmode.css";

GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";

function PdfLoadMode() {

const [selectedFile,setSelectedFile] = useState(null);
const [pdf,setPdf] = useState(null);
const [pagesText,setPagesText] = useState([]);
const [loading,setLoading] = useState(false);
const [error,setError] = useState("");
const [currentPage,setCurrentPage] = useState(1);
const [searchTerm,setSearchTerm] = useState("");
const [speaking,setSpeaking] = useState(false);
const [voices,setVoices] = useState([]);
const [selectedVoice,setSelectedVoice] = useState(null);

const canvasRef = useRef(null);

const totalPages = pagesText.length;


/* ================= Voices ================= */

useEffect(()=>{

function loadVoices(){

const v = window.speechSynthesis.getVoices();

setVoices(v);

if(v.length>0 && !selectedVoice){

const femaleVoice = v.find(v=>v.name.toLowerCase().includes("female"));

setSelectedVoice(femaleVoice || v[0]);

}

}

loadVoices();

window.speechSynthesis.onvoiceschanged = loadVoices;

},[selectedVoice]);


/* ================= File Upload ================= */

const handleFileChange = (e)=>{

setError("");
setPagesText([]);
setSelectedFile(e.target.files[0]);
setPdf(null);
setCurrentPage(1);
setSearchTerm("");

stopSpeaking();

};


/* ================= Extract Text ================= */

const extractTextAndLoadPdf = async(file)=>{

setLoading(true);

try{

const reader = new FileReader();

reader.onload = async()=>{

const typedArray = new Uint8Array(reader.result);

const loadedPdf = await pdfjsLib.getDocument({data:typedArray}).promise;

setPdf(loadedPdf);

const temp = [];

for(let i=1;i<=loadedPdf.numPages;i++){

const page = await loadedPdf.getPage(i);

const content = await page.getTextContent();

const text = content.items.map(i=>i.str).join(" ");

temp.push(text);

}

setPagesText(temp);

renderPage(loadedPdf,1);

setLoading(false);

};

reader.readAsArrayBuffer(file);

}catch(err){

setError("Failed to process PDF");

setLoading(false);

}

};


/* ================= Render Page ================= */

const renderPage = async(pdfDoc,pageNum)=>{

if(!pdfDoc || !canvasRef.current) return;

const page = await pdfDoc.getPage(pageNum);

const viewport = page.getViewport({scale:1.5});

const canvas = canvasRef.current;

const ctx = canvas.getContext("2d");

canvas.width = viewport.width;
canvas.height = viewport.height;

await page.render({

canvasContext:ctx,
viewport

}).promise;

};


/* ================= Page Change ================= */

useEffect(()=>{

if(pdf) renderPage(pdf,currentPage);

stopSpeaking();

},[pdf,currentPage]);


/* ================= Highlight Search ================= */

const highlightedText = useMemo(()=>{

const pageText = pagesText[currentPage-1] || "";

if(!searchTerm.trim()) return pageText;

const regex = new RegExp(`(${searchTerm})`,"gi");

const parts = pageText.split(regex);

return parts.map((p,i)=>

regex.test(p) ? <mark key={i}>{p}</mark> : p

);

},[searchTerm,pagesText,currentPage]);


/* ================= Speech ================= */

const speakText = ()=>{

const text = pagesText[currentPage-1];

if(!text) return;

stopSpeaking();

const utter = new SpeechSynthesisUtterance(text);

utter.voice = selectedVoice;

utter.onstart = ()=>setSpeaking(true);
utter.onend = ()=>setSpeaking(false);

window.speechSynthesis.speak(utter);

};

const stopSpeaking = ()=>{

window.speechSynthesis.cancel();

setSpeaking(false);

};


/* ================= Clear ================= */

const clearAll = ()=>{

stopSpeaking();

setSelectedFile(null);
setPagesText([]);
setPdf(null);
setError("");
setCurrentPage(1);
setSearchTerm("");

};


/* ================= UI ================= */

return(

<div className="pdf-container">

<h2 className="pdf-title">
📄 PDF Load & Extract Mode
</h2>

<input
type="file"
accept=".pdf"
onChange={handleFileChange}
className="pdf-input"
/>

<div className="pdf-buttons">

<button
onClick={()=>selectedFile && extractTextAndLoadPdf(selectedFile)}
disabled={!selectedFile || loading}
className="pdf-btn primary"
>

{loading ? "Loading PDF..." : "Load PDF"}

</button>

<button
onClick={clearAll}
className="pdf-btn danger"
>

Clear

</button>

</div>


{pdf && (

<>

<canvas
ref={canvasRef}
className="pdf-canvas"
/>

<div className="pdf-search">

<input
type="text"
placeholder="Search text"
value={searchTerm}
onChange={(e)=>setSearchTerm(e.target.value)}
/>

</div>


<div className="pdf-text">

{highlightedText || <i>No text found</i>}

</div>


<div className="pdf-controls">

<button
onClick={()=>setCurrentPage(p=>Math.max(1,p-1))}
>

← Prev

</button>

<span>

Page {currentPage} / {totalPages}

</span>

<button
onClick={()=>setCurrentPage(p=>Math.min(totalPages,p+1))}
>

Next →

</button>

<select
value={selectedVoice?.name || ""}
onChange={(e)=>{

const voice = voices.find(v=>v.name===e.target.value);

setSelectedVoice(voice);

}}

>

{voices.map(v=>(

<option key={v.name} value={v.name}>

{v.name}

</option>

))}

</select>

<button
onClick={speaking ? stopSpeaking : speakText}
className="pdf-btn listen"
>

{speaking ? "Stop" : "Listen"}

</button>

</div>


<button
onClick={()=>{

const blob = new Blob([pagesText.join("\n\n")],{type:"text/plain"});

const url = URL.createObjectURL(blob);

const a = document.createElement("a");

a.href = url;
a.download = "extracted.txt";

a.click();

}}

className="pdf-btn download"

>

Download Extracted Text

</button>

</>

)}

{error && <p className="pdf-error">{error}</p>}

</div>

);

}

export default PdfLoadMode;