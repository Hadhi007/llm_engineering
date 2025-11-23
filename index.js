import OpenAI from 'openai';
import axios from 'axios';
import * as cheerio from 'cheerio';
import dotenv from 'dotenv';

dotenv.config();

// Initialize OpenAI client (only if API key is provided)
const openai = process.env.OPENAI_API_KEY ? new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
}) : null;

// Configuration
const AI_PROVIDER = process.env.AI_PROVIDER || 'ollama'; // 'openai' or 'ollama'
const OLLAMA_MODEL = process.env.OLLAMA_MODEL || 'llama2';
const OLLAMA_URL = process.env.OLLAMA_URL || 'http://localhost:11434';

/**
 * Scrapes the content from a given URL
 * @param {string} url - The URL to scrape
 * @returns {Promise<string>} - The scraped text content
 */
async function scrapeWebsite(url) {
  try {
    console.log(`Scraping website: ${url}`);
    
    // Fetch the HTML content
    const response = await axios.get(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
      },
      timeout: 10000
    });

    // Load HTML into cheerio
    const $ = cheerio.load(response.data);

    // Remove script, style, and other non-content elements
    $('script, style, nav, footer, header, aside, iframe').remove();

    // Extract main content
    let content = $('body').text();

    // Clean up whitespace
    content = content
      .replace(/\s+/g, ' ')
      .replace(/\n+/g, '\n')
      .trim();

    // Limit content length (OpenAI has token limits)
    const maxLength = 8000;
    if (content.length > maxLength) {
      content = content.substring(0, maxLength) + '...';
    }

    return content;
  } catch (error) {
    throw new Error(`Failed to scrape website: ${error.message}`);
  }
}

/**
 * Generates a summary of the scraped content using OpenAI
 * @param {string} content - The content to summarize
 * @returns {Promise<string>} - The generated summary
 */
async function generateSummaryWithOpenAI(content) {
  try {
    console.log('Generating summary with OpenAI...');

    if (!openai) {
      throw new Error('OpenAI client not initialized. Please provide OPENAI_API_KEY.');
    }

    const completion = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [
        {
          role: 'system',
          content: 'You are a helpful assistant that creates concise and informative summaries of website content.'
        },
        {
          role: 'user',
          content: `Please provide a clear and concise summary of the following website content:\n\n${content}`
        }
      ],
      max_tokens: 500,
      temperature: 0.7,
    });

    return completion.choices[0].message.content;
  } catch (error) {
    throw new Error(`Failed to generate summary with OpenAI: ${error.message}`);
  }
}

/**
 * Generates a summary of the scraped content using Ollama (local)
 * @param {string} content - The content to summarize
 * @returns {Promise<string>} - The generated summary
 */
async function generateSummaryWithOllama(content) {
  try {
    console.log(`Generating summary with Ollama (${OLLAMA_MODEL})...`);

    const response = await axios.post(`${OLLAMA_URL}/api/generate`, {
      model: OLLAMA_MODEL,
      prompt: `You are a very funny assistant that creates concise and informative summaries of website content.\n\nPlease provide a clear and concise summary of the following website content:\n\n${content}`,
      stream: false,
    }, {
      timeout: 60000 // 60 seconds timeout for local processing
    });

    return response.data.response;
  } catch (error) {
    if (error.code === 'ECONNREFUSED') {
      throw new Error(`Failed to connect to Ollama at ${OLLAMA_URL}. Make sure Ollama is running (try: ollama serve)`);
    }
    throw new Error(`Failed to generate summary with Ollama: ${error.message}`);
  }
}

/**
 * Generates a summary using the configured AI provider
 * @param {string} content - The content to summarize
 * @returns {Promise<string>} - The generated summary
 */
async function generateSummary(content) {
  if (AI_PROVIDER === 'openai') {
    return generateSummaryWithOpenAI(content);
  } else if (AI_PROVIDER === 'ollama') {
    return generateSummaryWithOllama(content);
  } else {
    throw new Error(`Unknown AI provider: ${AI_PROVIDER}. Use 'openai' or 'ollama'.`);
  }
}

/**
 * Main function to scrape and summarize a website
 * @param {string} url - The URL to scrape and summarize
 */
async function scrapeAndSummarize(url) {
  try {
    // Validate URL
    if (!url) {
      throw new Error('Please provide a URL');
    }

    // Validate AI provider setup
    if (AI_PROVIDER === 'openai' && !process.env.OPENAI_API_KEY) {
      throw new Error('OPENAI_API_KEY not found in environment variables');
    }

    console.log(`\n=== Website Summarizer (${AI_PROVIDER.toUpperCase()}) ===\n`);

    // Step 1: Scrape the website
    const content = await scrapeWebsite(url);
    console.log(`✓ Successfully scraped ${content.length} characters\n`);

    // Step 2: Generate summary
    const summary = await generateSummary(content);
    
    console.log('=== Summary ===\n');
    console.log(summary);
    console.log('\n==================\n');

    return summary;
  } catch (error) {
    console.error('Error:', error.message);
    process.exit(1);
  }
}

// Get URL from command line arguments
const url = 'https://developers.facebook.com/';

if (!url) {
  console.log('Usage: node index.js <URL>');
  console.log('Example: node index.js https://example.com');
  console.log('\nAI Provider:', AI_PROVIDER);
  if (AI_PROVIDER === 'ollama') {
    console.log('Ollama Model:', OLLAMA_MODEL);
    console.log('Ollama URL:', OLLAMA_URL);
  }
  process.exit(1);
}

// Run the main function
scrapeAndSummarize(url);
