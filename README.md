# Smart Job Application Assistant

A privacy-first Chrome extension that analyzes job descriptions, matches them against your skills, and highlights relevant keywords inline.

## 🎯 Features (v1)

- **Automatic Job Analysis**: Extracts job descriptions from popular job boards
- **Skill Matching**: Rule-based matching with synonym support
- **Match Scoring**: Weighted scoring (required vs nice-to-have skills)
- **Inline Highlighting**: Highlights matched skills directly on the page
- **Floating Panel**: Shows match percentage, matched skills, and missing skills
- **Configurable Skills**: Manage your skill profile through the popup UI
- **100% Local**: No backend, no network requests, complete privacy

## 🚀 Installation

### From Source

1. **Clone or download** this repository
2. **Install dependencies**:
   ```bash
   npm install
   ```
3. **Build the extension**:
   ```bash
   npm run build
   ```
4. **Load in Chrome**:
   - Open Chrome and navigate to `chrome://extensions/`
   - Enable "Developer mode" (toggle in top-right)
   - Click "Load unpacked"
   - Select the extension directory

## 📖 Usage

### First Time Setup

1. Click the extension icon in your browser toolbar
2. Configure your skills:
   - Click "Add Skill"
   - Enter skill name, category, and priority (required/nice-to-have)
   - Add synonyms for better matching (e.g., "JS" for "JavaScript")
3. Adjust settings as needed (auto-analyze, highlighting, etc.)

### Analyzing Jobs

The extension automatically analyzes job postings when you visit supported platforms:
- LinkedIn Jobs
- Indeed
- Lever
- Greenhouse
- Workable
- Breezy HR

You can also:
- Click "Analyze Current Page" in the popup to manually trigger analysis
- Toggle the overlay on/off
- Customize highlight colors

### Managing Skills

**Import/Export**: Save and share your skill profile as JSON

**Categories**: Organize skills by category (e.g., "Programming Languages", "Frameworks")

**Priorities**:
- **Required**: Skills you must have (70% weight in scoring)
- **Nice-to-have**: Optional skills (30% weight in scoring)

## 🏗️ Project Structure

```
smart-job-application-assistant/
├── src/
│   ├── types.ts                 # TypeScript interfaces & types
│   ├── content.ts               # Content script (main orchestrator)
│   ├── background.ts            # Background service worker
│   ├── popup.ts                 # Popup UI logic
│   ├── utils/
│   │   ├── skillMatcher.ts      # Skill matching algorithm
│   │   └── textExtractor.ts     # DOM text extraction
│   └── ui/
│       ├── overlay.ts           # Floating match panel
│       └── highlighter.ts       # Inline highlighting
├── popup.html                   # Popup UI structure
├── popup.css                    # Popup styles
├── manifest.json                # Chrome extension manifest (MV3)
├── tsconfig.json                # TypeScript configuration
└── package.json                 # Dependencies
```

## 🔧 Development

### Build Commands

```bash
npm run build      # Compile TypeScript
npm run watch      # Watch mode for development
npm run clean      # Clean dist folder
```

### Development Workflow

1. Make changes to source files in `src/`
2. Run `npm run watch` for automatic recompilation
3. Reload the extension in Chrome (`chrome://extensions/` → reload icon)
4. Test on job posting pages

## 🔒 Privacy & Security

- **No Network Requests**: Everything runs locally in your browser
- **No Data Collection**: We don't collect, store, or transmit any data
- **No External APIs**: All processing happens on your device
- **No Account Required**: No sign-ups, no authentication
- **Local Storage Only**: Skills stored in `chrome.storage.local`

## 🎨 Customization

### Adding New Job Platforms

Edit [src/utils/textExtractor.ts](src/utils/textExtractor.ts):

```typescript
const PLATFORM_SELECTORS: Record<string, string[]> = {
  'newplatform.com': [
    '.job-description-selector',
    '#another-selector',
  ],
};
```

Then add to `manifest.json` content_scripts matches:

```json
"matches": [
  "https://newplatform.com/*"
]
```

### Adjusting Score Weights

Edit [src/utils/skillMatcher.ts](src/utils/skillMatcher.ts):

```typescript
// Change weights in calculateScore function
const requiredScore = (requiredMatched / requiredTotal) * 0.7;  // 70%
const niceToHaveScore = (niceToHaveMatched / niceToHaveTotal) * 0.3;  // 30%
```

## 🗺️ Roadmap (v2)

Future enhancements (NOT implemented in v1):

- [ ] Job title/company extraction
- [ ] Save jobs for tracking
- [ ] Application status management
- [ ] Optional AI summarization
- [ ] Dashboard for saved jobs
- [ ] Export/import job data

**Note**: v1 includes type definitions for v2 features but does NOT implement them.

## 🐛 Known Limitations

- Text extraction depends on page structure (may not work on all sites)
- Dynamic content loading may require manual re-analysis
- Synonym matching is exact (case-insensitive) but not semantic
- No fuzzy matching (e.g., "React" won't match "React.js" without synonyms)

## 📝 License

MIT License - See LICENSE file for details

## 🤝 Contributing

Contributions welcome! Please:

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 💡 Tips

- **Be specific with synonyms**: Add common variations (e.g., "JS", "ES6" for "JavaScript")
- **Categorize thoughtfully**: Good categories help organize large skill lists
- **Use "Required" sparingly**: Only mark truly essential skills as required
- **Check extraction**: If analysis fails, try manually triggering it after page load
- **Customize colors**: Pick highlight colors that work well with your job sites

## 📞 Support

For issues, questions, or feature requests, please open an issue on GitHub.

---

**Version**: 1.0.0  
**Manifest Version**: 3  
**Minimum Chrome Version**: 88+
