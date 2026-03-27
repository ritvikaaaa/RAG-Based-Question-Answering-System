import re
from typing import List


def _split_sentences(text: str) -> List[str]:
    """
    Split text into sentences using regex — no nltk dependency needed.
    Handles common abbreviations and decimal numbers to avoid false splits.
    """
    # Protect common abbreviations and decimals from being split
    text = re.sub(r'\b(Mr|Mrs|Ms|Dr|Prof|Sr|Jr|vs|etc|i\.e|e\.g)\.\s', r'\1<PERIOD> ', text)
    text = re.sub(r'(\d+)\.(\d+)', r'\1<DECIMAL>\2', text)

    # Split on sentence-ending punctuation followed by whitespace + capital letter
    sentences = re.split(r'(?<=[.!?])\s+(?=[A-Z\"])', text)

    # Restore protected patterns
    sentences = [
        s.replace('<PERIOD>', '.').replace('<DECIMAL>', '.')
        for s in sentences
    ]

    return [s.strip() for s in sentences if s.strip()]


def chunk_text(
    text: str,
    chunk_size: int = 500,
    overlap: int = 100
) -> List[str]:
    """
    Splits text into overlapping chunks that respect sentence boundaries.
    chunk_size and overlap are measured in words.
    """
    sentences = _split_sentences(text)
    chunks: List[str] = []

    current_words: List[str] = []
    current_len = 0

    for sentence in sentences:
        sentence_words = sentence.split()
        sentence_len = len(sentence_words)

        # If adding this sentence exceeds chunk size, flush and start new chunk
        if current_len + sentence_len > chunk_size and current_words:
            chunks.append(" ".join(current_words))

            # Keep overlap worth of words from the end of current chunk
            overlap_words = current_words[-overlap:] if overlap < len(current_words) else current_words
            current_words = overlap_words + sentence_words
            current_len = len(current_words)
        else:
            current_words.extend(sentence_words)
            current_len += sentence_len

    # Flush remaining
    if current_words:
        chunks.append(" ".join(current_words))

    return chunks
