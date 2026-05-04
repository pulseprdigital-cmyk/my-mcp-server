import express from "express";
import fs from "fs";
import path from "path";
import { exec } from "child_process";

const app = express();
app.use(express.json());

// IMPORTANT: limit scope to avoid heavy RAM usage
const PROJECT_ROOT = process.cwd();

/**
 * TOOL: Read File (safe)
 */
app.post("/tool/read_file", (req, res) => {
  const { filePath } = req.body;

  try {
    const fullPath = path.join(PROJECT_ROOT, filePath);

    if (!fs.existsSync(fullPath)) {
      return res.json({ success: false, error: "File not found" });
    }

    const stats = fs.statSync(fullPath);

    // prevent loading large files
    if (stats.size > 500000) {
      return res.json({ success: false, error: "File too large" });
    }

    const content = fs.readFileSync(fullPath, "utf-8");

    res.json({ success: true, content });
  } catch (err) {
    res.json({ success: false, error: err.message });
  }
});

/**
 * TOOL: Run Command (controlled)
 */
app.post("/tool/run_command", (req, res) => {
  const { command } = req.body;

  exec(command, { cwd: PROJECT_ROOT, timeout: 15000 }, (err, stdout, stderr) => {
    if (err) {
      return res.json({ success: false, error: stderr });
    }

    res.json({ success: true, output: stdout });
  });
});

/**
 * HEALTH CHECK (important for Render)
 */
app.get("/", (req, res) => {
  res.send("MCP Server Running");
});

// REQUIRED for Render
const PORT = process.env.PORT || 3001;

app.listen(PORT, () => {
  console.log(`MCP Server running on port ${PORT}`);
});