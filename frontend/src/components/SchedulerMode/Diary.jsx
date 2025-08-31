// src/components/SchedulerMode/Diary.jsx
import React, { useState } from "react";
import { saveAs } from "file-saver";
import { Document, Packer, Paragraph, TextRun } from "docx";
import jsPDF from "jspdf";

const Diary = () => {
  const [note, setNote] = useState("");
  const [notesList, setNotesList] = useState([]);
  const [showModal, setShowModal] = useState(false); // modal state

  const addNote = () => {
    if (!note.trim()) return;
    const newNote = {
      id: Date.now(),
      text: note,
      date: new Date().toLocaleString(),
    };
    setNotesList([newNote, ...notesList]);
    setNote("");
    setShowModal(false); // close modal after adding
  };

  const clearNotes = () => setNotesList([]);

  const downloadPDF = () => {
    if (!notesList.length) return alert("No notes to download!");
    const doc = new jsPDF();
    notesList.forEach((n, index) => {
      doc.text(`${n.date}: ${n.text}`, 10, 10 + index * 10);
    });
    doc.save("Diary.pdf");
  };

  const downloadWord = async () => {
    if (!notesList.length) return alert("No notes to download!");
    const doc = new Document({
      sections: [
        {
          children: notesList.map(
            (n) =>
              new Paragraph({
                children: [
                  new TextRun({
                    text: `${n.date}: ${n.text}`,
                    bold: true,
                  }),
                ],
              })
          ),
        },
      ],
    });
    const blob = await Packer.toBlob(doc);
    saveAs(blob, "Diary.docx");
  };

  return (
    <div className="p-6 bg-white rounded-2xl shadow-md w-full max-w-3xl mx-auto mt-6 relative">
      <h2 className="text-2xl font-bold mb-4 text-center">📔 Diary for Notes</h2>
      <small className="text-red-500 block mb-4">
        ⚠️ Please download your note file — this diary is temporary!
      </small>

      {/* Button to open modal */}
      <div className="text-center mb-4">
        <button
          onClick={() => setShowModal(true)}
          className="px-6 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition"
        >
          ✍️ Write a Note
        </button>
      </div>

      {/* Notes List */}
      {notesList.length === 0 ? (
        <p className="text-gray-500 text-center">No notes yet.</p>
      ) : (
        <ul className="space-y-2 mb-4 max-h-64 overflow-y-auto">
          {notesList.map((n) => (
            <li key={n.id} className="border p-2 rounded shadow-sm bg-gray-50">
              <p className="text-gray-600 text-sm">{n.date}</p>
              <p className="text-gray-800">{n.text}</p>
            </li>
          ))}
        </ul>
      )}

      {/* Download & Clear Buttons */}
      <div className="flex gap-2 flex-wrap justify-center">
        <button
          onClick={downloadPDF}
          className="px-4 py-2 rounded bg-green-600 text-white hover:bg-green-700 transition"
        >
          Download PDF
        </button>
        <button
          onClick={downloadWord}
          className="px-4 py-2 rounded bg-purple-600 text-white hover:bg-purple-700 transition"
        >
          Download Word
        </button>
        <button
          onClick={clearNotes}
          className="px-4 py-2 rounded bg-red-600 text-white hover:bg-red-700 transition"
        >
          Clear Notes
        </button>
      </div>

      {/* Modal for Writing Note */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-lg w-full max-w-lg relative animate-fadeIn scale-100">
            <h3 className="text-xl font-bold mb-4 text-center text-gray-800 dark:text-gray-100">
              ✏️ Write Your Note
            </h3>
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Type your note here..."
              className="w-full border p-3 rounded-lg resize-none dark:bg-gray-700 dark:text-gray-100"
              rows={5}
            />
            <div className="flex justify-end gap-2 mt-4">
              <button
                onClick={() => setShowModal(false)}
                className="px-4 py-2 rounded bg-gray-400 text-white hover:bg-gray-500 transition"
              >
                Cancel
              </button>
              <button
                onClick={addNote}
                className="px-4 py-2 rounded bg-blue-600 text-white hover:bg-blue-700 transition"
              >
                Add Note
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Animation */}
      <style>
        {`
          @keyframes fadeIn {
            from { opacity: 0; transform: scale(0.95); }
            to { opacity: 1; transform: scale(1); }
          }
          .animate-fadeIn {
            animation: fadeIn 0.3s ease-out forwards;
          }
        `}
      </style>
    </div>
  );
};

export default Diary;
