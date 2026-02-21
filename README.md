# NUB TER Filler

**Automated Teacher Evaluation for Northern University Bangladesh**

[![Chrome Web Store](https://img.shields.io/chrome-web-store/v/djjoonmndeafopifphkpmhcfjhjnagdn?label=Chrome%20Web%20Store&logo=google-chrome)](https://chromewebstore.google.com/detail/nub-ter-filler/djjoonmndeafopifphkpmhcfjhjnagdn)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Version](https://img.shields.io/badge/version-1.1-green.svg)](manifest.json)

A Chrome extension designed specifically for Northern University Bangladesh (NUB) students to streamline the Teacher Evaluation Report (TER) form filling process.

## What it does

NUB TER Filler automates the teacher evaluation form submission by allowing students to select preferred feedback options and automatically applying them across all evaluation questions. Complete your entire evaluation in seconds while maintaining full control over your responses.

## Key Features

**Time-Saving**
- Eliminates manual clicking through dozens of evaluation questions
- Fills all rating fields instantly with preferred feedback levels
- Automatically populates comment sections with custom feedback

**Flexible Options**
- Choose from 5 feedback levels: Strongly Agree, Agree, Neutral, Disagree, Strongly Disagree
- Select multiple options for varied responses across different questions
- Remembers preferences for future evaluations
- Custom comment support for detailed feedback

**Security & Privacy**
- Only works on the official NUB TER form page (`http://182.160.97.196:8088/studentportal/questionAnswer/create`)
- Validates course and teacher selection before proceeding
- No data sent to external servers - everything stays local
- Uses Chrome's built-in storage API for preference management

**User Experience**
- Clean, intuitive popup interface
- Real-time course and teacher information display
- Persistent storage of feedback preferences
- Designed specifically for NUB's student portal system

## Installation

### Chrome Web Store (Recommended)
1. Visit the [Chrome Web Store page](https://chromewebstore.google.com/detail/nub-ter-filler/djjoonmndeafopifphkpmhcfjhjnagdn)
2. Click "Add to Chrome"
3. Confirm installation when prompted

### Local Development
```bash
# Clone the repository
git clone https://github.com/alsayeedar/nub-ter-filler.git

# Navigate to the extension directory
cd nub-ter-filler

# Load in Chrome (chrome://extensions/ > Developer mode > Load unpacked)
```

## Usage

1. **Navigate to TER Form** - Log into NUB student portal and go to the Teacher Evaluation Report page
2. **Open Extension** - Click the NUB TER Filler icon in your Chrome toolbar
3. **Configure Preferences** - Select feedback options and add custom comments (automatically saved)
4. **Fill Form** - Click "Fill TER Form" to apply your preferences to all questions
5. **Submit** - Complete and submit the form as usual

## Technical Details

### Architecture
```
popup.html ◄──► content.js ◄──► NUB TER Form
    │               │
    └───────────────┴─────► Chrome Storage
```

### Core Components
- **manifest.json** - Extension configuration (Manifest V3, permissions: tabs, storage)
- **content.js** - Form detection, validation, and automated filling logic
- **popup.js/html** - User interface, preference management, and Chrome Storage API integration

### Key Functions
```javascript
fillTERForm(selectedValues, positiveComment, negativeComment)  // Main form filling
getCourseAndTeacherInfo()                                     // Course validation
loadSavedPreferences() / savePreferences()                    // Preference management
```

## Development

### File Structure
```
nub-ter-filler/
├── manifest.json          # Extension configuration
├── content.js            # Main form filling logic
├── popup.html/js         # User interface
├── icon*.png             # Extension icons
├── README.md             # Documentation
└── LICENSE               # MIT License
```

### Contributing
1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Open a Pull Request

## Important Notes

- Extension is designed exclusively for Northern University Bangladesh
- Only works on the official TER form URL for security purposes
- All preferences are stored locally on your device
- Intended to save time, not to bypass thoughtful evaluation

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Credits

- **Developer**: [Al Sayeed](https://github.com/alsayeedar)
- **AI Assistant**: Developed with Claude Sonnet 4
- **Community**: Northern University Bangladesh students

## Support

- **GitHub Issues**: [Create an issue](https://github.com/alsayeedar/nub-ter-filler/issues)
- **Chrome Web Store**: [Rate and review](https://chromewebstore.google.com/detail/nub-ter-filler/djjoonmndeafopifphkpmhcfjhjnagdn)

---

**Developed by [Al Sayeed](https://github.com/alsayeedar) with Claude Sonnet 4 for NUB students.**