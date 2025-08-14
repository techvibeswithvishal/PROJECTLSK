import React, { useState, useEffect, useMemo, useRef } from "react";
import * as pdfjsLib from "pdfjs-dist";
import { GlobalWorkerOptions } from "pdfjs-dist";

// Set worker path relative to public folder
GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";

function PdfLoadMode() {
  const [selectedFile, setSelectedFile] = useState(null);
  const [pdf, setPdf] = useState(null);
  const [pagesText, setPagesText] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState("");
  const [speaking, setSpeaking] = useState(false);
  const [voices, setVoices] = useState([]);
  const [selectedVoice, setSelectedVoice] = useState(null);

  const canvasRef = useRef(null);

  const totalPages = pagesText.length;

  // Load voices for speechSynthesis on mount and when voices change
  useEffect(() => {
    function loadVoices() {
      const v = window.speechSynthesis.getVoices();
      setVoices(v);
      if (v.length > 0 && !selectedVoice) {
        // Prefer female voice if available, else first voice
        const femaleVoice = v.find(voice =>
          voice.name.toLowerCase().includes("female") || voice.name.toLowerCase().includes("zira")
        );
        setSelectedVoice(femaleVoice || v[0]);
      }
    }
    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;
  }, [selectedVoice]);

  // Handle PDF file upload
  const handleFileChange = (event) => {
    setError("");
    setPagesText([]);
    setSelectedFile(event.target.files[0]);
    setPdf(null);
    setCurrentPage(1);
    setSearchTerm("");
    stopSpeaking();
  };

  // Load PDF, extract text, and set states
  const extractTextAndLoadPdf = async (file) => {
    setLoading(true);
    setPagesText([]);
    setError("");
    setCurrentPage(1);
    setSearchTerm("");
    stopSpeaking();

    try {
      const fileReader = new FileReader();

      fileReader.onload = async () => {
        try {
          const typedArray = new Uint8Array(fileReader.result);
          const loadedPdf = await pdfjsLib.getDocument({ data: typedArray }).promise;
          setPdf(loadedPdf);

          const tempPagesText = [];
          for (let i = 1; i <= loadedPdf.numPages; i++) {
            const page = await loadedPdf.getPage(i);
            const content = await page.getTextContent();
            const pageText = content.items.map(item => item.str).join(" ");
            tempPagesText.push(pageText.trim());
          }
          setPagesText(tempPagesText);

          // Render first page immediately
          renderPage(loadedPdf, 1);
        } catch (e) {
          setError("Error reading PDF content.");
          console.error(e);
        } finally {
          setLoading(false);
        }
      };

      fileReader.onerror = () => {
        setLoading(false);
        setError("Error reading the file.");
      };

      fileReader.readAsArrayBuffer(file);
    } catch (e) {
      setLoading(false);
      setError("Failed to process PDF file.");
      console.error(e);
    }
  };

  // Render PDF page to canvas (clearing canvas before render)
  const renderPage = async (pdfDoc, pageNum) => {
    if (!pdfDoc || !canvasRef.current) return;

    const page = await pdfDoc.getPage(pageNum);
    const scale = 1.5;
    const viewport = page.getViewport({ scale });

    const canvas = canvasRef.current;
    const context = canvas.getContext("2d");

    // Clear previous render
    context.clearRect(0, 0, canvas.width, canvas.height);

    canvas.width = viewport.width;
    canvas.height = viewport.height;

    const renderContext = {
      canvasContext: context,
      viewport,
    };

    await page.render(renderContext).promise;
  };

  // Re-render page on pdf or currentPage change
  useEffect(() => {
    if (pdf) renderPage(pdf, currentPage);
    stopSpeaking(); // stop speech on page change
  }, [pdf, currentPage]);

  // Highlight search terms in extracted text on current page
  const highlightedText = useMemo(() => {
    if (!searchTerm.trim()) return pagesText[currentPage - 1] || "";

    const regex = new RegExp(`(${searchTerm})`, "gi");
    const pageText = pagesText[currentPage - 1] || "";

    const parts = pageText.split(regex);
    return parts.map((part, index) =>
      regex.test(part) ? (
        <mark
          key={index}
          style={{
            backgroundColor: "#fde68a",
            padding: "0 2px",
            borderRadius: "2px",
          }}
        >
          {part}
        </mark>
      ) : (
        part
      )
    );
  }, [searchTerm, pagesText, currentPage]);

  // Download extracted text as .txt file
  const downloadText = () => {
    const blob = new Blob([pagesText.join("\n\n--- Page Break ---\n\n")], {
      type: "text/plain",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = selectedFile ? selectedFile.name.replace(/\.pdf$/i, ".txt") : "extracted.txt";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // Start speaking the current page text using selected voice
  const speakText = () => {
    if (!("speechSynthesis" in window)) {
      alert("Sorry, your browser does not support text-to-speech.");
      return;
    }
    stopSpeaking();

    const text = pagesText[currentPage - 1];
    if (!text) return;

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = selectedVoice?.lang || "en-US";
    utterance.voice = selectedVoice || null;
    utterance.rate = 1;
    utterance.pitch = 1;

    utterance.onstart = () => setSpeaking(true);
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);

    window.speechSynthesis.speak(utterance);
  };

  // Stop speech synthesis
  const stopSpeaking = () => {
    if (window.speechSynthesis.speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
    }
  };

  // Reset all states
  const clearAll = () => {
    stopSpeaking();
    setSelectedFile(null);
    setPagesText([]);
    setPdf(null);
    setError("");
    setCurrentPage(1);
    setSearchTerm("");
  };

  return (
    <div className="p-8 max-w-5xl mx-auto font-sans text-gray-900 bg-white rounded-lg shadow-lg">
      <h2 className="text-4xl font-extrabold mb-8 text-center select-none">
        📄 PDF Load & Extract Mode
      </h2>

      <input
        type="file"
        accept=".pdf"
        onChange={handleFileChange}
        aria-label="Upload PDF file"
        className="mb-6 block w-full border border-gray-300 rounded-lg px-4 py-3 text-gray-700
          placeholder-gray-400 focus:outline-none focus:ring-4 focus:ring-blue-500"
      />

      <div className="flex flex-wrap gap-4 mb-6">
        <button
          onClick={() => selectedFile && extractTextAndLoadPdf(selectedFile)}
          disabled={!selectedFile || loading}
          className={`flex-1 min-w-[140px] px-6 py-3 rounded-lg text-white font-semibold text-center transition-colors
            ${
              loading
                ? "bg-gray-400 cursor-not-allowed"
                : "bg-blue-600 hover:bg-blue-700 focus:ring-4 focus:ring-blue-300"
            }`}
          aria-busy={loading}
        >
          {loading ? (
            <span className="flex items-center justify-center gap-2">
              <svg
                className="animate-spin h-5 w-5 text-white"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                ></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"></path>
              </svg>
              Loading PDF...
            </span>
          ) : (
            "Load PDF"
          )}
        </button>

        <button
          onClick={clearAll}
          disabled={loading && !selectedFile}
          className="flex-1 min-w-[140px] px-6 py-3 rounded-lg bg-red-600 hover:bg-red-700 text-white font-semibold transition-colors focus:ring-4 focus:ring-red-300"
        >
          Clear
        </button>
      </div>

      {pdf && (
        <>
          <canvas
            ref={canvasRef}
            className="border border-gray-300 rounded-lg mb-6 mx-auto block max-w-full shadow-md"
            style={{ maxHeight: "700px", width: "auto" }}
            aria-label={`Rendered PDF page ${currentPage}`}
          />

          <div className="mb-4">
            <label htmlFor="searchInput" className="block mb-2 font-semibold text-gray-800">
              Search Text:
            </label>
            <input
              id="searchInput"
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Type to highlight text"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-4 focus:ring-blue-500"
              aria-label="Search extracted text"
            />
          </div>

          <div
            tabIndex={0}
            aria-label={`Extracted text from page ${currentPage}`}
            className="border border-gray-300 rounded-lg p-5 mb-6 max-h-72 overflow-y-auto whitespace-pre-wrap bg-gray-50 font-mono text-sm leading-relaxed"
          >
            {highlightedText || <i>No text found on this page.</i>}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <button
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="px-5 py-2 rounded-lg bg-gray-300 hover:bg-gray-400 disabled:opacity-50 font-semibold transition"
              aria-label="Previous page"
            >
              ← Prev
            </button>

            <span className="font-semibold text-lg">
              Page {currentPage} of {totalPages}
            </span>

            <button
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="px-5 py-2 rounded-lg bg-gray-300 hover:bg-gray-400 disabled:opacity-50 font-semibold transition"
              aria-label="Next page"
            >
              Next →
            </button>

            <select
              aria-label="Select voice"
              onChange={(e) => {
                const voice = voices.find((v) => v.name === e.target.value);
                setSelectedVoice(voice);
              }}
              value={selectedVoice?.name || ""}
              className="px-4 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-4 focus:ring-blue-500 font-medium"
            >
              {voices.map((voice) => (
                <option key={voice.name} value={voice.name}>
                  {voice.name} ({voice.lang})
                </option>
              ))}
            </select>

            <button
              onClick={speaking ? stopSpeaking : speakText}
              className={`px-6 py-2 rounded-lg font-semibold transition
                ${
                  speaking
                    ? "bg-red-600 hover:bg-red-700"
                    : "bg-indigo-600 hover:bg-indigo-700"
                } text-white`}
              aria-label={speaking ? "Stop speaking" : "Listen to text"}
            >
              {speaking ? "Stop" : "Listen"}
            </button>
          </div>

          <button
            onClick={downloadText}
            className="w-full md:w-auto px-8 py-3 rounded-lg bg-green-600 hover:bg-green-700 text-white font-bold transition focus:ring-4 focus:ring-green-300"
            aria-label="Download extracted text as file"
          >
            Download Extracted Text
          </button>
        </>
      )}

      {error && <p className="text-red-600 mt-6 font-semibold text-center">{error}</p>}
    </div>
  );
}

export default PdfLoadMode;
