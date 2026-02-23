const express = require("express");
const cors = require("cors");
const { spawn } = require("child_process");
const fs = require("fs");
const path = require("path");
const { VM } = require("vm2");

const app = express();
app.use(cors());
app.use(express.json({ limit: "10mb" }));

// Timeout in milliseconds
const EXECUTION_TIMEOUT = 5000;

// Supported languages
const LANGUAGES = {
  javascript: { ext: "js", runner: "node" },
  python: { ext: "py", runner: "python" },
  cpp: { ext: "cpp", runner: "g++" },
  java: { ext: "java", runner: "javac" },
};

// Create temp directory if it doesn't exist
const tmpDir = path.join(__dirname, "temp");
if (!fs.existsSync(tmpDir)) {
  fs.mkdirSync(tmpDir);
}

// Function to execute code safely
const executeCode = async (language, code, input = "") => {
  return new Promise((resolve) => {
    try {
      if (language === "javascript") {
        // JavaScript: Use VM2 for sandboxing
        try {
          const vm = new VM({
            timeout: EXECUTION_TIMEOUT,
            sandbox: { console },
          });
          
          let output = "";
          const originalLog = console.log;
          console.log = (...args) => {
            output += args.join(" ") + "\n";
          };

          vm.run(code);
          console.log = originalLog;
          resolve({ success: true, output: output || "Code executed successfully" });
        } catch (err) {
          resolve({ success: false, output: err.message });
        }
      } else if (language === "python") {
        // Python: Execute as subprocess
        executeExternal("python", code, input, resolve);
      } else if (language === "cpp") {
        // C++: Compile and run
        compileCpp(code, input, resolve);
      } else if (language === "java") {
        // Java: Compile and run
        compileJava(code, input, resolve);
      } else {
        resolve({ success: false, output: "Unsupported language" });
      }
    } catch (err) {
      resolve({ success: false, output: err.message });
    }
  });
};

// Helper: Execute external language
const executeExternal = (runner, code, input, callback) => {
  const tempFile = path.join(tmpDir, `temp_${Date.now()}.${runner === "python" ? "py" : "js"}`);
  
  fs.writeFileSync(tempFile, code);

  const process = spawn(runner, [tempFile]);
  let output = "";
  let errorOutput = "";
  let finished = false;

  const timeout = setTimeout(() => {
    if (!finished) {
      process.kill();
      callback({ success: false, output: "Execution timeout (5s limit)" });
      finished = true;
    }
  }, EXECUTION_TIMEOUT);

  process.stdout.on("data", (data) => {
    output += data.toString();
  });

  process.stderr.on("data", (data) => {
    errorOutput += data.toString();
  });

  process.on("close", (code) => {
    if (!finished) {
      clearTimeout(timeout);
      fs.unlinkSync(tempFile);
      
      if (code !== 0 && errorOutput) {
        callback({ success: false, output: errorOutput });
      } else {
        callback({ success: true, output: output || "Completed successfully" });
      }
      finished = true;
    }
  });

  if (input) {
    process.stdin.write(input);
    process.stdin.end();
  }
};

// Helper: Compile and run C++
const compileCpp = (code, input, callback) => {
  const timestamp = Date.now();
  const srcFile = path.join(tmpDir, `temp_${timestamp}.cpp`);
  const exeFile = path.join(tmpDir, `temp_${timestamp}.exe`);

  fs.writeFileSync(srcFile, code);

  const compile = spawn("g++", [srcFile, "-o", exeFile]);
  let compileErr = "";

  compile.stderr.on("data", (data) => {
    compileErr += data.toString();
  });

  compile.on("close", (code) => {
    if (code !== 0) {
      fs.unlinkSync(srcFile);
      callback({ success: false, output: compileErr || "Compilation failed" });
    } else {
      const run = spawn(exeFile);
      let output = "";

      const timeout = setTimeout(() => {
        run.kill();
        callback({ success: false, output: "Execution timeout (5s limit)" });
      }, EXECUTION_TIMEOUT);

      run.stdout.on("data", (data) => {
        output += data.toString();
      });

      run.on("close", () => {
        clearTimeout(timeout);
        fs.unlinkSync(srcFile);
        fs.unlinkSync(exeFile);
        callback({ success: true, output });
      });

      if (input) {
        run.stdin.write(input);
        run.stdin.end();
      }
    }
  });
};

// Helper: Compile and run Java
const compileJava = (code, input, callback) => {
  const className = code.match(/public\s+class\s+(\w+)/)?.[1] || "Main";
  const timestamp = Date.now();
  const srcFile = path.join(tmpDir, `${className}.java`);

  fs.writeFileSync(srcFile, code);

  const compile = spawn("javac", [srcFile]);
  let compileErr = "";

  compile.stderr.on("data", (data) => {
    compileErr += data.toString();
  });

  compile.on("close", (code) => {
    if (code !== 0) {
      callback({ success: false, output: compileErr || "Compilation failed" });
    } else {
      const run = spawn("java", ["-cp", tmpDir, className]);
      let output = "";

      const timeout = setTimeout(() => {
        run.kill();
        callback({ success: false, output: "Execution timeout (5s limit)" });
      }, EXECUTION_TIMEOUT);

      run.stdout.on("data", (data) => {
        output += data.toString();
      });

      run.on("close", () => {
        clearTimeout(timeout);
        fs.unlinkSync(srcFile);
        fs.unlinkSync(path.join(tmpDir, `${className}.class`));
        callback({ success: true, output });
      });

      if (input) {
        run.stdin.write(input);
        run.stdin.end();
      }
    }
  });
};

// REST API Endpoint
app.post("/run", async (req, res) => {
  const { language, code, input } = req.body;

  if (!language || !code) {
    return res.status(400).json({ success: false, output: "Missing language or code" });
  }

  if (!LANGUAGES[language]) {
    return res.status(400).json({
      success: false,
      output: `Unsupported language. Supported: ${Object.keys(LANGUAGES).join(", ")}`,
    });
  }

  try {
    const result = await executeCode(language, code, input);
    res.json(result);
  } catch (err) {
    res.status(500).json({ success: false, output: err.message });
  }
});

// Health check endpoint
app.get("/health", (req, res) => {
  res.json({ status: "Backend is running", supportedLanguages: Object.keys(LANGUAGES) });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`✅ Server running on port ${PORT}`);
  console.log(`📝 Supported languages: ${Object.keys(LANGUAGES).join(", ")}`);
});