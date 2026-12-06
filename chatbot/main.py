
import re

from fastapi import FastAPI
from pydantic import BaseModel


app = FastAPI(
    title="Smart Campus Lost and Found Chatbot",
    description="A chatbot that helps students and staff use the Lost and Found platform.",
    version="1.0.0"
)


class ChatRequest(BaseModel):
    message: str


class ChatResponse(BaseModel):
    reply: str


def get_bot_response(message: str) -> str:
    message = message.lower().strip()
    words = set(re.findall(r"\b\w+\b", message))

    # Greetings
    if words.intersection({"hello", "hi", "hey"}):
        return "Hello! Welcome to Smart Campus Lost and Found. How can I help you?"

    # Recovering an item
    elif any(phrase in message for phrase in [
        "get my", "get back", "recover",
        "retrieve", "return my"
    ]):
        return "To recover your item, check your potential matches, communicate privately with the finder, verify ownership, and complete the recovery confirmation after the physical handover."

    # AI matching
    elif words.intersection({"match", "matching", "ai"}):
        return "AI Match compares your item report with reports of the opposite type using image similarity, description similarity, and item details. Open your report and click AI Match to start the search."

    # Found item reporting
    elif "found" in words:
        return "To report a found item, log in to your campus account, open Report Found Item, enter the item details and submit. Found-item information is kept private from ordinary users."

    # Lost item reporting
    elif "lost" in words:
        return "To report a lost item, log in to your campus account, open Report Lost Item, enter the item details, add a photo if available, and submit the report."

    # Claiming an item
    elif words.intersection({"claim", "ownership"}):
        return "If you find a potential match, follow the claim process shown in your account. You may need to verify ownership with the finder."

    # Notifications
    elif words.intersection({"notification", "notifications"}):
        return "You will receive an in-app notification when the system identifies a potential match for your report."

    # Private chat
    elif words.intersection({"contact", "chat"}):
        return "If a potential match is identified, you can use the private chat feature to communicate and verify the item."

    else:
        return "Sorry, I couldn't understand that question. You can ask me about reporting lost items, reporting found items, AI matching, claiming, notifications, chatting, or recovering an item."


@app.get("/")
def home():
    return {
        "message": "Smart Campus Lost and Found Chatbot API is running!"
    }


@app.post("/chat", response_model=ChatResponse)
def chat(request: ChatRequest):
    reply = get_bot_response(request.message)
    return ChatResponse(reply=reply)
