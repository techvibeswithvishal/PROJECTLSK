import React, {
  useEffect,
  useMemo,
  useRef,
  useState
} from "react";
import * as pdfjsLib from "pdfjs-dist";
import { GlobalWorkerOptions } from "pdfjs-dist";
import Tesseract from "tesseract.js";
import "./styling/pdfloadmode.css";

GlobalWorkerOptions.workerSrc =
  "/pdf.worker.min.mjs";

function PdfLoadMode() {
  const [selectedFile, setSelectedFile] =
    useState(null);

  const [pdf, setPdf] = useState(null);
  const [pagesText, setPagesText] =
    useState([]);

  const [loading, setLoading] =
    useState(false);

  const [progress, setProgress] =
    useState(0);

  const [error, setError] =
    useState("");

  const [currentPage, setCurrentPage] =
    useState(1);

  const [searchTerm, setSearchTerm] =
    useState("");

  const [speaking, setSpeaking] =
    useState(false);

  const [voices, setVoices] =
    useState([]);

  const [selectedVoice, setSelectedVoice] =
    useState(null);

  const canvasRef = useRef(null);

  const totalPages = pagesText.length;

  /* ---------------- VOICES ---------------- */
  useEffect(() => {
    const loadVoices = () => {
      const list =
        window.speechSynthesis.getVoices();

      setVoices(list);

      if (
        list.length &&
        !selectedVoice
      ) {
        setSelectedVoice(
          list[0]
        );
      }
    };

    loadVoices();

    speechSynthesis.onvoiceschanged =
      loadVoices;

    return () => {
      speechSynthesis.onvoiceschanged =
        null;
    };
  }, [selectedVoice]);

  /* ---------------- FILE ---------------- */
  const handleFileChange = (e) => {
    const file =
      e.target.files?.[0] || null;

    stopSpeaking();

    setSelectedFile(file);
    setPdf(null);
    setPagesText([]);
    setCurrentPage(1);
    setSearchTerm("");
    setError("");
    setProgress(0);
  };

  /* ---------------- RENDER PAGE ---------------- */
  const renderPage = async (
    pdfDoc,
    pageNum
  ) => {
    if (
      !pdfDoc ||
      !canvasRef.current
    )
      return;

    const page =
      await pdfDoc.getPage(pageNum);

    const viewport =
      page.getViewport({
        scale: 1.45
      });

    const canvas =
      canvasRef.current;

    const ctx =
      canvas.getContext("2d");

    canvas.width =
      viewport.width;

    canvas.height =
      viewport.height;

    await page.render({
      canvasContext: ctx,
      viewport
    }).promise;
  };

  /* ---------------- OCR ---------------- */
  const runOCR = async (
    canvas,
    pageIndex,
    total
  ) => {
    const {
      data: { text }
    } =
      await Tesseract.recognize(
        canvas,
        "eng",
        {
          logger: (m) => {
            if (
              m.status ===
              "recognizing text"
            ) {
              const pagePercent =
                (pageIndex /
                  total) *
                  100;

              const current =
                m.progress *
                (100 / total);

              setProgress(
                Math.round(
                  pagePercent +
                    current
                )
              );
            }
          }
        }
      );

    return text;
  };

  /* ---------------- LOAD PDF ---------------- */
  const loadPdf = async () => {
    if (!selectedFile) return;

    setLoading(true);
    setError("");
    setProgress(0);

    try {
      const buffer =
        await selectedFile.arrayBuffer();

      const typedArray =
        new Uint8Array(buffer);

      const loadedPdf =
        await pdfjsLib
          .getDocument({
            data: typedArray
          })
          .promise;

      setPdf(loadedPdf);

      const extracted = [];

      for (
        let i = 1;
        i <= loadedPdf.numPages;
        i++
      ) {
        const page =
          await loadedPdf.getPage(i);

        const textContent =
          await page.getTextContent();

        let text =
          textContent.items
            .map(
              (item) =>
                item.str
            )
            .join(" ");

        /* if no text => OCR */
        if (
          !text.trim() ||
          text.length < 10
        ) {
          const viewport =
            page.getViewport({
              scale: 2
            });

          const tempCanvas =
            document.createElement(
              "canvas"
            );

          const ctx =
            tempCanvas.getContext(
              "2d"
            );

          tempCanvas.width =
            viewport.width;

          tempCanvas.height =
            viewport.height;

          await page.render({
            canvasContext: ctx,
            viewport
          }).promise;

          text =
            await runOCR(
              tempCanvas,
              i - 1,
              loadedPdf.numPages
            );
        }

        extracted.push(text);

        setProgress(
          Math.round(
            (i /
              loadedPdf.numPages) *
              100
          )
        );
      }

      setPagesText(extracted);
      setCurrentPage(1);

      await renderPage(
        loadedPdf,
        1
      );
    } catch (err) {
      console.error(err);
      setError(
        "Failed to process PDF."
      );
    } finally {
      setLoading(false);
    }
  };

  /* ---------------- PAGE CHANGE ---------------- */
  useEffect(() => {
    if (pdf) {
      renderPage(pdf, currentPage);
      stopSpeaking();
    }
  }, [pdf, currentPage]);

  /* ---------------- SEARCH ---------------- */
  const highlightedText =
    useMemo(() => {
      const pageText =
        pagesText[currentPage - 1] ||
        "";

      if (!searchTerm.trim())
        return pageText;

      const regex =
        new RegExp(
          `(${searchTerm})`,
          "gi"
        );

      const parts =
        pageText.split(regex);

      return parts.map(
        (part, i) =>
          regex.test(part) ? (
            <mark key={i}>
              {part}
            </mark>
          ) : (
            part
          )
      );
    }, [
      pagesText,
      currentPage,
      searchTerm
    ]);

  /* ---------------- SPEAK ---------------- */
  const speakText = () => {
    const text =
      pagesText[currentPage - 1];

    if (!text) return;

    stopSpeaking();

    const utter =
      new SpeechSynthesisUtterance(
        text
      );

    if (selectedVoice) {
      utter.voice =
        selectedVoice;
    }

    utter.onstart = () =>
      setSpeaking(true);

    utter.onend = () =>
      setSpeaking(false);

    utter.onerror = () =>
      setSpeaking(false);

    speechSynthesis.speak(
      utter
    );
  };

  const stopSpeaking = () => {
    speechSynthesis.cancel();
    setSpeaking(false);
  };

  /* ---------------- DOWNLOAD ---------------- */
  const downloadText = () => {
    const blob = new Blob(
      [pagesText.join("\n\n")],
      {
        type: "text/plain"
      }
    );

    const url =
      URL.createObjectURL(blob);

    const a =
      document.createElement("a");

    a.href = url;
    a.download =
      "extracted.txt";
    a.click();

    URL.revokeObjectURL(url);
  };

  return (
    <div className="pdf-container">
      <div className="pdf-glass">
        <h2 className="pdf-title">
          ✨ 📄 PDF extractor
        </h2>

        <p className="pdf-sub">
          Read text PDFs + Image
          PDFs with OCR
        </p>

        <input
          type="file"
          accept=".pdf"
          onChange={
            handleFileChange
          }
          className="pdf-input"
        />

        <div className="pdf-action-grid">
          <button
            onClick={loadPdf}
            disabled={
              !selectedFile ||
              loading
            }
            className="pdf-btn primary"
          >
            {loading
              ? "Processing..."
              : "📄 Load PDF"}
          </button>

          <button
            onClick={() => {
              stopSpeaking();
              setSelectedFile(
                null
              );
              setPdf(null);
              setPagesText(
                []
              );
              setCurrentPage(
                1
              );
            }}
            className="pdf-btn danger"
          >
            🗑 Clear
          </button>
        </div>

        {loading && (
          <div className="pdf-progress-wrap">
            <div className="pdf-progress-bar">
              <div
                className="pdf-progress-fill"
                style={{
                  width: `${progress}%`
                }}
              ></div>
            </div>

            <p>
              Processing...{" "}
              {progress}%
            </p>
          </div>
        )}

        {pdf && (
          <>
            <div className="pdf-viewer">
              <canvas
                ref={canvasRef}
                className="pdf-canvas"
              />
            </div>

            <div className="pdf-toolbar">
              <input
                className="pdf-search"
                placeholder="Search text..."
                value={searchTerm}
                onChange={(e) =>
                  setSearchTerm(
                    e.target
                      .value
                  )
                }
              />

              <select
                className="pdf-select"
                value={
                  selectedVoice?.name ||
                  ""
                }
                onChange={(e) => {
                  const v =
                    voices.find(
                      (x) =>
                        x.name ===
                        e.target
                          .value
                    );

                  setSelectedVoice(
                    v
                  );
                }}
              >
                {voices.map(
                  (v) => (
                    <option
                      key={
                        v.name
                      }
                      value={
                        v.name
                      }
                    >
                      {v.name}
                    </option>
                  )
                )}
              </select>
            </div>

            <div className="pdf-page-nav">
              <button
                className="pdf-btn mini"
                onClick={() =>
                  setCurrentPage(
                    (p) =>
                      Math.max(
                        1,
                        p - 1
                      )
                  )
                }
              >
                ← Prev
              </button>

              <span className="pdf-page-count">
                Page {currentPage} /{" "}
                {totalPages}
              </span>

              <button
                className="pdf-btn mini"
                onClick={() =>
                  setCurrentPage(
                    (p) =>
                      Math.min(
                        totalPages,
                        p + 1
                      )
                  )
                }
              >
                Next →
              </button>
            </div>

            <div className="pdf-text-box">
              {highlightedText}
            </div>

            <div className="pdf-bottom-grid">
              <button
                onClick={
                  speaking
                    ? stopSpeaking
                    : speakText
                }
                className="pdf-btn listen"
              >
                {speaking
                  ? "🔇 Stop"
                  : "🔊 Listen"}
              </button>

              <button
                onClick={
                  downloadText
                }
                className="pdf-btn download"
              >
                ⬇ Download
              </button>
            </div>
          </>
        )}

        {error && (
          <p className="pdf-error">
            {error}
          </p>
        )}
      </div>
    </div>
  );
}

export default PdfLoadMode;