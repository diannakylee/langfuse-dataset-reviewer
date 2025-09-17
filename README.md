# Langfuse Dataset Reviewer

A custom web interface for reviewing and evaluating Langfuse datasets locally with multi-integration support.

![Langfuse Dataset Reviewer Screenshot](https://via.placeholder.com/800x400/667eea/ffffff?text=Langfuse+Dataset+Reviewer)

## 🚀 Features

- **Interactive Dataset Review**: Browse and evaluate Langfuse trace datasets with ease
- **Side-by-Side Comparison**: Clean table format comparing AI output vs expected output
- **Image Viewer**: Navigate multiple images with thumbnails and arrow controls
- **Fast Navigation**: Keyboard shortcuts for lightning-fast annotation workflow
- **Multi-Integration Support**: Simultaneously push evaluations to multiple platforms
- **Auto-Save Functionality**: Seamless navigation with automatic comment saving
- **Export Capabilities**: Download evaluations as CSV for further analysis
- **Responsive Design**: Works perfectly on desktop and tablet devices
- **Collapsible Details**: Confidence reasons collapsed by default to reduce clutter

## ⌨️ Keyboard Shortcuts

- **← →** Arrow keys: Navigate between dataset items
- **Tab**: Save evaluation and move to next item
- **Enter**: Create new line in comment textarea (normal behavior)
- **Escape**: Return to dataset selection screen

## 🎯 Quick Start

### Prerequisites
- **Node.js** (version 14 or higher)
- **Web browser** (Chrome, Firefox, Safari, or Edge)

### Installation

1. **Clone or download this repository**
   ```bash
   git clone https://github.com/YOUR_USERNAME/langfuse-dataset-reviewer.git
   cd langfuse-dataset-reviewer
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure your integrations**
   ```bash
   cp config.example.js config.js
   ```
   Edit `config.js` with your actual API credentials (see Configuration section below).

4. **Start the application**
   ```bash
   npm start
   ```

5. **Open in your browser**
   Navigate to `http://localhost:3000`

## ⚙️ Configuration

The application supports multiple integrations. Copy `config.example.js` to `config.js` and configure the services you want to use:

### Langfuse Integration
```javascript
LANGFUSE_PUBLIC_KEY: "pk_your_actual_public_key",
LANGFUSE_SECRET_KEY: "sk_your_actual_secret_key",
LANGFUSE_HOST: "https://cloud.langfuse.com" // or your self-hosted URL
```

### Google Sheets Integration
```javascript
GOOGLE_SHEETS_API_KEY: "your_google_api_key",
GOOGLE_SHEET_ID: "your_google_sheet_id_from_url"
```

**Setup Steps:**
1. Create a Google Cloud Project
2. Enable Google Sheets API
3. Create credentials (OAuth2 or Service Account)
4. Create a sheet with headers: `Item ID`, `Dataset ID`, `Comment`, `Timestamp`, `Evaluator`, `Created`
5. Extract the Sheet ID from the URL: `https://docs.google.com/spreadsheets/d/{SHEET_ID}/edit`

### Airtable Integration
```javascript
AIRTABLE_API_KEY: "your_airtable_personal_access_token",
AIRTABLE_BASE_ID: "your_airtable_base_id"
```

**Setup Steps:**
1. Create an Airtable base
2. Create a table called "Evaluations" with these fields:
   - `Item ID` (Single line text)
   - `Dataset ID` (Single line text)
   - `Comment` (Long text)
   - `Timestamp` (Date & time)
   - `Evaluator` (Single line text)
   - `Created` (Date & time)
3. Get your API key from Account settings
4. Get Base ID from the API documentation page

### Slack Integration (Optional)
```javascript
SLACK_WEBHOOK_URL: "your_slack_incoming_webhook_url"
```

**Setup Steps:**
1. Create a Slack app in your workspace
2. Add Incoming Webhooks feature
3. Create a webhook for your desired channel
4. Copy the webhook URL

## 🎮 How to Use

### Basic Workflow

1. **Select Dataset**: Choose from available datasets on the main screen
2. **Review Images**: View trace input images with navigation controls for multiple photos
3. **Compare Outputs**: Examine AI output vs expected output in side-by-side table
4. **Add Comments**: Write evaluation comments in the notes section
5. **Navigate**: Use keyboard shortcuts to save and move between items
6. **Export**: Download your evaluation results when complete

### Interface Layout

- **Left Side**: Image viewer with room information and navigation controls
- **Right Side**: Comparison table showing field-by-field differences
- **Bottom**: Full-width notes section for adding evaluation comments
- **Top**: Compact progress bar and navigation controls

### Tips for Efficient Evaluation

- Use **Tab key** to quickly save and move to the next item
- **Arrow keys** work globally - even while typing comments
- **Click confidence reasons** to expand/collapse detailed explanations
- Comments are **auto-saved** when navigating with arrow keys
- Use **Escape** to quickly return to dataset selection

## 🔧 Development

### Running in Development Mode
```bash
npm start
```

The application runs in mock mode by default with sample data. Add your Langfuse credentials to `config.js` to connect to real datasets.

### Project Structure
```
langfuse-dataset-reviewer/
├── public/
│   ├── index.html          # Main HTML structure
│   ├── styles.css          # All styling and responsive design
│   └── script.js           # Frontend JavaScript logic
├── config.js               # Configuration file (create from example)
├── config.example.js       # Template configuration file
├── server.js               # Express server with API endpoints
├── package.json            # Dependencies and scripts
└── README.md              # This file
```

### API Endpoints

- `GET /api/datasets` - Retrieve available datasets
- `GET /api/datasets/:id/items` - Get items for specific dataset
- `POST /api/evaluations` - Submit evaluation with multi-integration push
- `GET /api/health` - Check server status and integration configuration

## 📊 Data Flow

1. **Input**: Langfuse trace datasets containing images and structured JSON outputs
2. **Processing**: Manual evaluation with comments and structured comparison
3. **Output**: Simultaneous distribution to configured integrations:
   - **Langfuse**: Evaluation storage and analysis
   - **Google Sheets**: Spreadsheet analysis and sharing
   - **Airtable**: Structured database with rich field types
   - **Slack**: Real-time team notifications

## 🐛 Troubleshooting

### Common Issues

**"npm is not recognized"**
- Ensure Node.js is properly installed
- Restart your terminal/command prompt

**Port 3000 already in use**
- Change `PORT: 3000` in `config.js` to a different port like `3001`
- Or stop other applications using port 3000

**Images not loading**
- Check your internet connection
- Verify image URLs in the dataset are accessible

**Integration errors**
- Verify API credentials in `config.js`
- Check the server console for detailed error messages
- Ensure all required fields are configured for each integration

**"Cannot read properties of undefined"**
- Make sure all files are properly saved
- Restart the server with `npm start`
- Check that `config.js` exists (copy from `config.example.js`)

### Getting Help

1. Check the server console for error messages
2. Verify all files are in the correct locations
3. Ensure Node.js is installed: `node --version`
4. Make sure dependencies are installed: `npm install`

## 🤝 Contributing

We welcome contributions! Here's how to get started:

1. **Fork the repository**
2. **Create a feature branch**: `git checkout -b feature/amazing-feature`
3. **Make your changes**: Implement your feature or fix
4. **Test thoroughly**: Ensure everything works as expected
5. **Commit your changes**: `git commit -m 'Add amazing feature'`
6. **Push to the branch**: `git push origin feature/amazing-feature`
7. **Open a Pull Request**: Describe your changes and their benefits

### Development Guidelines

- Follow existing code style and formatting
- Add comments for complex logic
- Test with multiple datasets and integrations
- Ensure responsive design works on different screen sizes
- Update README if adding new features or configuration options

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- Built for the [Langfuse](https://langfuse.com) ecosystem
- Inspired by the need for efficient dataset evaluation workflows
- Thanks to all contributors and users providing feedback

---

**Made with ❤️ for better AI evaluation workflows**