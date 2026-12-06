"""Open this file in PyCharm and press the green ▶ (Run) button to start the server.
Then open http://localhost:8000/docs in your browser.
"""
import uvicorn

if __name__ == "__main__":
    uvicorn.run("app.main:app", host="127.0.0.1", port=8000, reload=True)
