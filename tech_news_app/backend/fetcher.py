import feedparser
import re
import hashlib
from typing import List, Dict, Any
import google.generativeai as genai
import os
from datetime import datetime
from bs4 import BeautifulSoup
import httpx
from dotenv import load_dotenv

load_dotenv()

# Configure Gemini
api_key = os.environ.get("GEMINI_API_KEY")
if api_key:
    genai.configure(api_key=api_key)
    model = genai.GenerativeModel('gemini-flash-latest')
else:
    model = None
    print("Warning: GEMINI_API_KEY not found in environment. Summarization will be disabled.")

BIG_TECH_COMPANIES = ["Google", "Microsoft", "Apple", "Amazon", "Meta", "OpenAI", "Anthropic", "Alphabet", "Facebook"]

RSS_FEEDS = [
    "https://techcrunch.com/feed/",
    "https://www.theverge.com/rss/index.xml",
    "https://feeds.arstechnica.com/arstechnica/index",
]

def generate_id(link: str) -> str:
    return hashlib.md5(link.encode('utf-8')).hexdigest()

def clean_html(html_content: str) -> str:
    soup = BeautifulSoup(html_content, "html.parser")
    return soup.get_text(separator=" ", strip=True)

def identify_companies(text: str) -> List[str]:
    text_lower = text.lower()
    mentioned = set()
    for company in BIG_TECH_COMPANIES:
        # Simple string matching; could be enhanced with bounded word regex
        if re.search(r'\b' + company.lower() + r'\b', text_lower):
            if company == "Alphabet":
                 mentioned.add("Google")
            elif company == "Facebook":
                 mentioned.add("Meta")
            else:
                 mentioned.add(company)
    return list(mentioned)

def fetch_tech_news() -> List[Dict[str, Any]]:
    all_articles = []
    
    for feed_url in RSS_FEEDS:
        try:
            feed = feedparser.parse(feed_url)
            source_name = feed.feed.title if hasattr(feed.feed, 'title') else "Unknown Source"
            
            for entry in feed.entries[:20]: # Parse top 20 from each to keep it fast
                title = entry.title
                link = entry.link
                published = entry.published if hasattr(entry, 'published') else datetime.now().isoformat()
                
                # Get snippet from summary or content
                raw_summary = ""
                if hasattr(entry, 'summary'):
                     raw_summary = entry.summary
                elif hasattr(entry, 'content'):
                     raw_summary = entry.content[0].value
                     
                snippet = clean_html(raw_summary)
                # Cap snippet length
                snippet = snippet[:300] + "..." if len(snippet) > 300 else snippet

                # Filter: Only keep if Big Tech is mentioned in title or snippet
                combined_text = f"{title} {snippet}"
                companies = identify_companies(combined_text)
                
                if companies:
                    all_articles.append({
                        "id": generate_id(link),
                        "title": title,
                        "link": link,
                        "source": source_name,
                        "published": published,
                        "companies_mentioned": companies,
                        "snippet": snippet
                    })
        except Exception as e:
            print(f"Error parsing feed {feed_url}: {e}")

    # Sort newest first (naive sort by string for now, could parse dates robustly)
    return sorted(all_articles, key=lambda x: x["published"], reverse=True)

def summarize_article_with_gemini(url: str, snippet: str) -> str:
    """Uses Gemini to generate a bulleted summary of an article URL/Snippet."""
    if not model:
         return "AI summarization is currently unavailable (No API Key). Here is the original snippet:\n" + snippet

    prompt = f"""
    Please act as a concise tech news analyst. I am providing you with the link and a short snippet of a news article about Big Tech.
    
    Article Link: {url}
    Article Snippet: {snippet}
    
    Tasks:
    1. Do not browse the link directly (unless you have a tool for it, but assume you only have the snippet). Instead, analyze the snippet to infer the core news event.
    2. Provide a 3-bullet-point executive summary of this development.
    3. Keep it professional, objective, and focus purely on the facts and implications for the tech industry.
    4. Format output strictly as markdown bullet points. Use '-' for bullets.
    
    If the snippet is too short to provide 3 good points, provide what you logically can based on the context.
    """
    
    try:
         # For a real robust solution we might use an HTTP client to fetch the full article text first,
         # but summarizing the snippet is safer to avoid scraping blocks for this demo.
         response = model.generate_content(prompt)
         return response.text
    except Exception as e:
         print(f"Gemini error: {e}")
         return "Error generating AI summary."

         # asdfasdfa
