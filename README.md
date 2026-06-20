# BigQuery Release Notes Hub 🚀

A modern, responsive, and visually rich dashboard designed to monitor, search, filter, and share Google Cloud BigQuery release updates.

This project fetches the official BigQuery Atom feed, parses it via a lightweight Python Flask backend, and presents it through a premium Slate-Dark themed front-end built using vanilla HTML, CSS, and JavaScript.

---

## Features

- **Real-time Feed Retrieval**: Retrieves the latest updates directly from the official Google Cloud BigQuery release feed.
- **Client-Side Filtering & Search**: Categorize updates by *Features*, *Announcements*, or *Issues/Deprecations*, with live, instant keyword searching.
- **Visual Design**: Sleek dark mode first UI featuring glowing gradients, color-coded update indicators (green for features, blue for announcements, red for issues), and micro-animations.
- **Twitter/X Sharing**: Select any update card to open a floating share bar that builds a pre-populated Tweet intent with appropriate hashtags.

---

## Tech Stack

- **Backend**: Python, Flask (standard library XML parsing)
- **Frontend**: Vanilla HTML5, Custom CSS3 (variables, transitions, grid/flexbox), Vanilla JavaScript (ES6)

---

## Getting Started

### Prerequisites

- Python 3.10+
- `pip`

### Installation & Run

1. **Clone or Navigate to the Directory**:
   ```bash
   cd Rubina-event-talks-app
   ```

2. **Set up Virtual Environment**:
   ```bash
   python3 -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```

3. **Install Dependencies**:
   ```bash
   pip install flask
   ```

4. **Run the Application**:
   ```bash
   python app.py
   ```

5. **Access the Dashboard**:
   Open your browser and navigate to **http://localhost:5000**.

---

## File Structure

```
├── app.py                  # Flask server and XML parser
├── templates/
│   └── index.html          # Application structure
├── static/
│   ├── css/
│   │   └── style.css       # Premium styles and layout
│   └── js/
│       └── app.js          # Client-side reactivity & sharing
├── .gitignore              # Git ignored files & folders
└── README.md               # Project documentation
```
