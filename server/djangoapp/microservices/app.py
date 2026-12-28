import json
import os
import nltk
from flask import Flask
from nltk.sentiment import SentimentIntensityAnalyzer

app = Flask("Sentiment Analyzer")

# Ensure bundled VADER lexicon is available offline
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
if BASE_DIR not in nltk.data.path:
    nltk.data.path.insert(0, BASE_DIR)

try:
    sia = SentimentIntensityAnalyzer()
except LookupError:
    nltk.download("vader_lexicon", download_dir=BASE_DIR, quiet=True)
    sia = SentimentIntensityAnalyzer()


@app.get('/')
def home():
    return "Welcome to the Sentiment Analyzer. Use /analyze/<text> to get the sentiment"


@app.get('/analyze/<input_txt>')
def analyze_sentiment(input_txt):
    scores = sia.polarity_scores(input_txt)
    pos = float(scores['pos'])
    neg = float(scores['neg'])
    neu = float(scores['neu'])
    res = "positive"
    if neg > pos and neg > neu:
        res = "negative"
    elif neu > neg and neu > pos:
        res = "neutral"
    return json.dumps({"sentiment": res})


if __name__ == "__main__":
    port = int(os.getenv("PORT", "5050"))
    app.run(host="0.0.0.0", port=port, debug=False)
