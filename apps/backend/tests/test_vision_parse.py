from app.pipeline import vision


def test_extract_json():
    text = "result: {\"hello\": 1}"
    data = vision._extract_json(text)
    assert data["hello"] == 1
