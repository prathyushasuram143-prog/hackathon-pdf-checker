
import { useState } from "react";
import axios from "axios";
import "./App.css";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

function App() {
  const [file, setFile] = useState(null);

  const [question, setQuestion] = useState("");

  const [answer, setAnswer] = useState("");

  const [loading, setLoading] = useState(false);

  const [chatHistory, setChatHistory] = useState([]);

  const [uploadSuccess, setUploadSuccess] = useState(false);

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
  };

  const handleUpload = async () => {
    if (!file) {
      alert("Please select a PDF first");
      return;
    }

    const formData = new FormData();
    formData.append("pdf", file);

    try {
      const res = await axios.post(
        "http://localhost:4000/upload",
        formData
      );

      alert(res.data.message);
      setUploadSuccess(true);
    } catch (error) {
      console.log(error);
      alert("Upload failed");
      setUploadSuccess(false);
    }
  };

  const handleNewChat = () => {
    setChatHistory([]);
    setQuestion("");
    setAnswer("");
  };


  
const handleChat = async () => {
  if (!question.trim()) {
    alert("Please enter a question");
    return;
  }

  try {
    setLoading(true);
    setAnswer("");

    const res = await axios.post(
      "http://localhost:4000/chat",
      { question }
    );

    const aiAnswer = res.data.answer;

    setAnswer(aiAnswer);

    setChatHistory((prev) => [
      ...prev,
      {
        question: question,
        answer: aiAnswer
      }
    ]);

    setQuestion("");

  } catch (error) {
    console.log(error);
    alert("Failed to get AI response");

  } finally {
    setLoading(false);
  }
};


  
return (
  <div className="app-container">

    {/* Sidebar */}
    <aside className="sidebar">
      <div className="logo">✦ PDF GENIUS</div>

      <div className="sidebar-menu">
        <button onClick={handleNewChat}>
          ✧ New Chat
        </button>
        <button>▤ My Documents</button>
        <button>◷ Chat History</button>
      </div>
    </aside>

    {/* Main Dashboard */}
    <main className="main-content">

      <header className="header">
        <h1>Welcome to <span>PDF Genius</span></h1>
        <span>✦ AI Assistant</span>
      </header>

      
  <section className="upload-section">

    <div className="upload-icon">✦</div>

    <h2>Your AI Document Assistant</h2>

    <p>Upload your PDF and let AI understand your documents.</p>

    <div className="upload-box">

      <div className="upload-symbol">📄</div>

      <h3>Upload your PDF</h3>

      <p>Choose a document to start chatting</p>

      <input
        type="file"
        accept=".pdf"
        onChange={handleFileChange}
      />

      {file && <p>{file.name}</p>}

      <button onClick={handleUpload}>
        Upload Document
      </button>

      {uploadSuccess && (
        <p className="upload-success">
          ✓ PDF uploaded successfully!
        </p>
      )}

    </div>

  </section>


    <section className="chat-section">
      <h2>✦ Chat with your PDF</h2>

      <div className="chat-input">
        <input
          type="text"
          placeholder="Ask anything about your PDF..."
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              handleChat();
            }
          }}
        />

        <button onClick={handleChat} disabled={loading}>
          {loading ? "Thinking..." : "Ask AI ✦"}
        </button>
      </div>

      

    {loading && (
      <div className="answer-box">
        <h3>✦ AI is thinking...</h3>

        <p>Please wait while I analyze your PDF.</p>

        <div className="loading-dots">
          <span></span>
          <span></span>
          <span></span>
        </div>

      </div>
    )}



    </section>


    {chatHistory.map((chat, index) => (
      <div className="history-item" key={index}>

        <div className="user-message">
          <strong>You</strong>
          <p>{chat.question}</p>
        </div>

        <div className="answer-box">
          <h3>✦ AI Response</h3>

          <ReactMarkdown remarkPlugins={[remarkGfm]}>
            {chat.answer}
          </ReactMarkdown>
        </div>

      </div>
    ))}




    </main>

  </div>
);

}

export default App;
