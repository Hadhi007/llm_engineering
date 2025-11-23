# Website Summarizer

A simple Node.js application that scrapes website content and generates concise summaries using OpenAI's GPT API.

## Features

- 🌐 Web scraping using Axios and Cheerio
- 🤖 AI-powered summarization with OpenAI GPT-3.5
- 🧹 Automatic content cleaning (removes scripts, styles, navigation elements)
- 📝 Concise and informative summaries
- ⚡ Easy to use command-line interface

## Prerequisites

- Node.js (v14 or higher)
- **For OpenAI**: OpenAI API key ([Get one here](https://platform.openai.com/api-keys))
- **For Ollama** (local, free): [Ollama](https://ollama.ai/) installed and running

## Installation

1. Clone or download this repository

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file in the root directory:
```bash
cp .env.example .env
```

4. Configure your AI provider in the `.env` file:

**Option A: Using Ollama (Local, Free)**
```bash
AI_PROVIDER=ollama
OLLAMA_MODEL=llama2
OLLAMA_URL=http://localhost:11434
```

Make sure Ollama is installed and running:
```bash
# Install Ollama from https://ollama.ai/
# Pull a model
ollama pull llama2
# Start Ollama server (if not running)
ollama serve
```

**Option B: Using OpenAI (Cloud, Paid)**
```bash
AI_PROVIDER=openai
OPENAI_API_KEY=your_actual_api_key_here
```

## Usage

Run the application with a URL as an argument:

```bash
npm start https://example.com
```

Or directly with Node:

```bash
node index.js https://example.com
```

### Example

```bash
node index.js https://en.wikipedia.org/wiki/Artificial_intelligence
```

The application will:
1. Scrape the website content
2. Clean and process the text
3. Send it to OpenAI for summarization
4. Display the summary in your terminal

## How It Works

1. **Web Scraping**: Uses Axios to fetch the HTML and Cheerio to parse and extract text content
2. **Content Cleaning**: Removes unnecessary elements (scripts, styles, navigation) and limits content length
3. **AI Summarization**: Sends the cleaned content to your chosen AI provider:
   - **Ollama**: Runs locally on your machine (free, private, no API costs)
   - **OpenAI**: Cloud-based GPT-3.5 (requires API key and credits)
4. **Output**: Displays the summary in a readable format

## Configuration

You can modify the following in `.env`:

- **AI_PROVIDER**: Choose between `openai` or `ollama`
- **OLLAMA_MODEL**: Use different Ollama models (e.g., `llama2`, `mistral`, `codellama`)
- **OLLAMA_URL**: Change if Ollama is running on a different port or machine

You can also modify the following in `index.js`:

- **OpenAI Model**: Change `gpt-3.5-turbo` to `gpt-4` for better summaries (higher cost)
- **Max Tokens**: Adjust `max_tokens` to control OpenAI summary length
- **Temperature**: Modify `temperature` (0-1) to control creativity
- **Content Length**: Change `maxLength` to scrape more or less content

### Available Ollama Models

Some popular models you can use with Ollama:
```bash
ollama pull llama2        # Meta's Llama 2 (default)
ollama pull mistral       # Mistral 7B (fast and efficient)
ollama pull llama3        # Meta's Llama 3 (more capable)
ollama pull phi           # Microsoft's Phi (small and fast)
```

## Dependencies

- `openai`: Official OpenAI API client
- `axios`: HTTP client for fetching web pages
- `cheerio`: HTML parser and scraper
- `dotenv`: Environment variable management

## Error Handling

The application includes error handling for:
- Missing URLs
- Invalid/unreachable websites
- Missing API keys
- Network timeouts
- OpenAI API errors

## Limitations

- Content is limited to 8000 characters to stay within API token limits
- Some websites may block scraping attempts
- JavaScript-rendered content may not be captured
- Rate limits apply based on your OpenAI API plan

## License

ISC

## Notes

- Keep your OpenAI API key secure and never commit it to version control
- Be mindful of API usage costs
- Respect website terms of service and robots.txt when scraping
