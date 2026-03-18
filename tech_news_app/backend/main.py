from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from typing import List, Optional
import os
from pydantic import BaseModel
from dotenv import load_dotenv

load_dotenv()

from fetcher import fetch_tech_news, summarize_article_with_gemini

app = FastAPI(title="Big Tech Daily Report API")

# Configure CORS for the frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # In production, restrict this
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class ArticleSummary(BaseModel):
    id: str
    title: str
    link: str
    source: str
    published: str
    companies_mentioned: List[str]
    snippet: str

class ArticleDetail(ArticleSummary):
    full_summary: Optional[str] = None

# In-memory cache for the latest news
cached_news = []

@app.on_event("startup")
async def startup_event():
    global cached_news
    # Fetch initial news on startup
    print("Fetching initial news...")
    cached_news = fetch_tech_news()
    print(f"Fetched {len(cached_news)} articles.")

@app.get("/api/news", response_model=List[ArticleSummary])
async def get_news_feed():
    """Returns the daily overview of Big Tech news."""
    return cached_news

@app.get("/api/news/{article_id}", response_model=ArticleDetail)
async def get_news_detail(article_id: str):
    """Returns detailed information for a specific article, including Gemini summary."""
    article = next((item for item in cached_news if item["id"] == article_id), None)
    if not article:
        raise HTTPException(status_code=404, detail="Article not found")

    detail = ArticleDetail(**article)

    # If we haven't summarized it yet, or to show real-time summarization
    if not detail.full_summary:
         detail.full_summary = summarize_article_with_gemini(article["link"], article["snippet"])

    return detail

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
