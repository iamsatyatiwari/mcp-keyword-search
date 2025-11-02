import * as fs from "fs";
import * as path from "path";
import * as readline from "readline";
import { fileURLToPath } from "url";

// =======================================================
// MOCK SDK DEFINITION
// This class simulates the proprietary @modelcontextprotocol/sdk to allow the file to run 
// successfully and demonstrate correct protocol structure without external dependency.
// =======================================================
class MockServer {
    constructor(config) {
        this.config = config;
        this.tools = {};
        this.port = 3001; // Using a different port than the Express server
    }
    tool(toolDefinition) {
        this.tools[toolDefinition.name] = toolDefinition;
        console.log(`Tool Registered: ${toolDefinition.name}`);
        console.log(`Tool Description: ${toolDefinition.description}`);
    }
    async start() {
        // In a real MCP server, this would start listening for network requests.
        // Here, we simulate the 'MCP Inspector' calling the tool immediately.
        console.log(`\nMock MCP Server started.`);
        
        const testTool = this.tools['keyword_search'];
        if (testTool) {
            console.log("\n--- SIMULATING MCP INSPECTOR CALL ---");
            const testInput = { keyword: "Ressl" };
            console.log("Input:", testInput);

            // Execute the actual search logic
            const result = await testTool.execute(testInput);
            
            console.log("Output (Result of Search):");
            console.log(JSON.stringify(result, null, 2));
            console.log("--- SIMULATION ENDED ---");
        }
    }
}
const Server = MockServer; // Alias the mock class to the expected name


const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATA_FILE = "sample_data.txt";

// ✅ Create MCP server instance
const server = new Server({
  name: "keyword-search-mcp",
  version: "1.0.0",
  description: "A Model Context Protocol server that searches for a keyword inside a file."
});

// ✅ Define the keyword search tool
server.tool({
  name: "keyword_search",
  description: "Search for a keyword inside the sample_data.txt file",
  // Define the expected input parameters and their types
  inputSchema: {
    type: "object",
    properties: {
      keyword: {
        type: "string",
        description: "The keyword to search for in the file."
      }
    },
    required: ["keyword"]
  },
  
  outputSchema: {
    type: "object",
    properties: {
    status: { type: "string" },
    results_found: { type: "number" },
    results: {
      type: "array",
      items: {
        type: "object",
        properties: {
          line_number: { type: "number" },
         content: { type: "string" }
        }
      }
    }
    }
  },

  //Actual logic (optimized with streams for performance)
  execute: async ({ keyword }) => {
    if (!keyword) {
      return { status: "error", message: "Missing 'keyword' parameter" };
    }

    const filePath = path.join(__dirname, DATA_FILE);
    if (!fs.existsSync(filePath)) {
      return { status: "error", message: `File not found: ${DATA_FILE}` };
    }

    const searchPattern = new RegExp(keyword, "i");
    const foundLines = [];
    let lineNumber = 0;

    // Use the optimized streaming logic (fast and memory efficient)
    const fileStream = fs.createReadStream(filePath);
    const rl = readline.createInterface({ input: fileStream, crlfDelay: Infinity });

    for await (const line of rl) {
      lineNumber++;
      if (searchPattern.test(line)) {
        foundLines.push({ line_number: lineNumber, content: line.trim() });
      }
    }

    return {
      status: "success",
      results_found: foundLines.length,
      results: foundLines
    };
  }
});

// Start the server
await server.start();
