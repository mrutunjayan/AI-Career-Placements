
import re


def clean_text(text):
    if not text:
        return ""

    text = re.sub(r"\s+", " ", text)
    return text.strip()


def extract_keywords(text):
    if not text:
        return []

    words = re.findall(r"\b[a-zA-Z][a-zA-Z+#.]*\b", text.lower())

    stop_words = {
        "the", "and", "for", "with", "this",
        "that", "from", "are", "was", "you",
        "your", "have", "has", "will", "can",
        "our", "into", "about", "their"
    }

    return list(dict.fromkeys(
        word for word in words
        if word not in stop_words and len(word) > 2
    ))


def calculate_match_percentage(required, available):
    required_set = set(x.lower() for x in required)
    available_set = set(x.lower() for x in available)

    if not required_set:
        return 0

    matched = required_set.intersection(available_set)

    return round(
        len(matched) / len(required_set) * 100,
        2
    )
