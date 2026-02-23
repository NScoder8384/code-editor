import React, { useState } from "react";
import Editor from "@monaco-editor/react";
import axios from "axios";
import "./App.css";

const API_URL = process.env.REACT_APP_API_URL || "http://localhost:5000";

const LANGUAGES = {
  javascript: { name: "JavaScript", defaultCode: 'console.log("Hello, World!");' },
  python: { name: "Python", defaultCode: 'print("Hello, World!")' },
  cpp: { name: "C++", defaultCode: '#include<iostream>\nusing namespace std;\nint main() {\n    cout << "Hello, World!" << endl;\n    return 0;\n}' },
  java: { name: "Java", defaultCode: 'public class Main {\n    public static void main(String[] args) {\n        System.out.println("Hello, World!");\n    }\n}' },
};

function App() {
  const [language, setLanguage] = useState("javascript");
  const [code, setCode] = useState(LANGUAGES.javascript.defaultCode);
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLanguageChange = (e) => {
    const lang = e.target.value;
    setLanguage(lang);
    setCode(LANGUAGES[lang].defaultCode);
    setOutput("");
  };

  const handleRunCode = async () => {
    setLoading(true);
    setOutput("Running...");
    try {
      const response = await axios.post(`${API_URL}/run`, {
        language,
        code,
        input,
      });

      if (response.data.success) {
        setOutput(response.data.output || "✅ Executed successfully");
      } else {
        setOutput(`❌ Error:\n${response.data.output}`);
      }
    } catch (error) {
      setOutput(`❌ Connection Error: ${error.message}\n\nMake sure backend is running at ${API_URL}`);
    } finally {
      setLoading(false);
    }
  };

  const handleClearOutput = () => {
    setOutput("");
  };

  return (
    <div className="app-container">
      <header className="header">
        <h1>💻 Browser-Based IDE</h1>
        <p>Edit, run, and test code directly in your browser</p>
      </header>

      <div className="controls">
        <div className="language-selector">
          <label htmlFor="language">Language:</label>
          <select id="language" value={language} onChange={handleLanguageChange}>
            {Object.entries(LANGUAGES).map(([key, value]) => (
              <option key={key} value={key}>
                {value.name}
              </option>
            ))}
          </select>
        </div>

        <button 
          className="run-button" 
          onClick={handleRunCode} 
          disabled={loading}
        >
          {loading ? "⏳ Running..." : "▶️ Run Code"}
        </button>

        <button className="clear-button" onClick={handleClearOutput}>
          🗑️ Clear Output
        </button>
      </div>

      <div className="main-content">
        <div className="editor-section">
          <h2>Code Editor</h2>
          <Editor
            height="100%"
            defaultLanguage={language}
            language={language}
            value={code}
            onChange={(value) => setCode(value || "")}
            theme="vs-dark"
            options={{
              minimap: { enabled: false },
              fontSize: 14,
              fontFamily: "'Fira Code', monospace",
              automaticLayout: true,
            }}
          />
        </div>

        <div className="io-section">
          <div className="input-area">
            <h2>📥 Input</h2>
            <textarea
              className="input-textarea"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Enter input here (if needed)..."
            />
          </div>

          <div className="output-area">
            <h2>📤 Output</h2>
            <pre className={`output-console ${output.includes("❌") ? "error" : ""}`}>
              {output || "Output will appear here..."}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
