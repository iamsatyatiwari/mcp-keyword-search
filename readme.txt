Ressl Assignment - Task 2: Keyword Search Tool

This project implements a keyword search tool using two approaches:

HTTP/Express server – provides a REST API endpoint.

MCP SDK mock server – simulates the proprietary Model Context Protocol.

Project Files

server.js – Express-based implementation for browser/Postman testing.

mcp_server_sdk.js – MCP mock implementation showing protocol structure.

sample_data.txt – File used for keyword searching.

Setup

Make sure you have Node.js (v18 or above) installed.

Install dependencies:

npm install express


Running the Servers

1. Express Server

Start the HTTP server:

node server.js


Then open in browser or Postman:

http://localhost:3000/search?keyword=Ressl


(Capture the successful JSON response from this test for your final submission screenshot.)

2. MCP Mock Server

Run the MCP simulation:

node mcp_server_sdk.js


It will print tool registration info and the keyword search result to the console.