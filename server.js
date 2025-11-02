import express from 'express';
import * as fs from 'fs';
import * as path from 'path';
import * as readline from 'readline';
import { fileURLToPath } from 'url'; 


const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;
const DATA_FILE = 'sample_data.txt';

app.get('/search', async (req, res) => {
    const keyword = req.query.keyword;
    
    if (!keyword) {
        return res.status(400).json({ status: 'error', message: "Missing 'keyword' parameter" });
    }

    const filePath = path.join(__dirname, DATA_FILE);
    const searchPattern = new RegExp(keyword, 'i'); // Case-insensitive search
    const foundLines = [];
    let lineNumber = 0;
    let fileStream = null; // Declare stream outside try/catch for cleanup

    if (!fs.existsSync(filePath)) {
        return res.status(404).json({ status: 'error', message: `File not found: ${DATA_FILE}` });
    }

    try {
        // 1. Create a readable stream (Non-blocking, low memory)
        fileStream = fs.createReadStream(filePath);
        
        // 2. Use readline to process the stream line by line efficiently
        const rl = readline.createInterface({
            input: fileStream,
            crlfDelay: Infinity 
        });

        // 3. Asynchronously process the file line by line
        for await (const line of rl) {
            lineNumber++;
            if (searchPattern.test(line)) {
                foundLines.push({
                    line_number: lineNumber,
                    content: line.trim()
                });
            }
        }
        
        res.json({
            status: 'success',
            tool_name: 'MCP Keyword Search Tool',
            keyword_searched: keyword,
            file_name: DATA_FILE,
            results_found: foundLines.length,
            results: foundLines
        });

    } catch (error) {
        console.error('File streaming error:', error.message);
        // Clean up the stream in case of an error
        if (fileStream) fileStream.close(); 
        return res.status(500).json({ status: 'error', message: 'Internal server error during file search.' });
    }
});

// Start the server listener
app.listen(PORT, () => {
    console.log(`MCP Server running on http://localhost:${PORT}`);
    console.log(`Test URL: http://localhost:${PORT}/search?keyword=Ressl`);
});