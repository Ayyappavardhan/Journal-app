# 📖 Journal App

A beautiful and intuitive journaling app built with React Native and Expo. Track your thoughts, moods, and memories with a clean and user-friendly interface.

## ✨ Features

### 📝 Journal Entries
- Create, edit, and delete journal entries
- Rich text support for detailed entries
- Optional titles for better organization
- Time and date tracking

### 😊 Mood Tracking
- Select from 5 different moods (Happy, Excited, Neutral, Sad, Anxious)
- Visual mood indicators with emojis
- Mood statistics and insights
- Track emotional patterns over time

### 🏷️ Tags & Organization
- Add custom tags to categorize entries
- Easy filtering and organization
- Visual tag display

### 📅 Calendar View
- View entries by date
- Visual indicators for days with entries
- Easy navigation through your journal history

### 🎨 Beautiful Design
- Clean and modern UI
- Dark and light mode support
- Warm, journal-inspired color scheme
- Smooth animations and transitions

## 🚀 Getting Started

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn
- Expo CLI

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd journal-app
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm start
```

4. Open the Expo Go app on your phone and scan the QR code, or run on an emulator.

## 📱 App Structure

```
app/
├── (tabs)/
│   ├── index.tsx          # Main journal entries list
│   ├── calendar.tsx       # Calendar view
│   └── mood.tsx           # Mood tracking and analytics
├── entry/
│   ├── new.tsx           # Create new entry
│   └── [id].tsx          # View/edit entry details
└── _layout.tsx           # Root layout

components/
├── JournalEntryCard.tsx  # Entry card component
├── ThemedText.tsx        # Themed text component
└── ThemedView.tsx        # Themed view component

services/
└── JournalStorage.ts     # AsyncStorage service

types/
└── journal.ts            # TypeScript interfaces

utils/
├── journal.ts            # Utility functions
└── sampleData.ts         # Sample data for testing
```

## 🛠️ Technologies Used

- **React Native** - Mobile app framework
- **Expo** - Development platform
- **TypeScript** - Type-safe JavaScript
- **AsyncStorage** - Local data persistence
- **React Native Calendars** - Calendar component
- **Expo Router** - File-based routing

## 📊 Data Storage

The app uses AsyncStorage for local data persistence. All journal entries are stored locally on the device, ensuring privacy and offline functionality.

## 🎯 Key Features Implemented

- ✅ Create and manage journal entries
- ✅ Mood tracking with visual indicators
- ✅ Tag-based organization
- ✅ Calendar view with entry indicators
- ✅ Edit and delete functionality
- ✅ Dark/light mode support
- ✅ Responsive design
- ✅ Sample data for testing

## 🔮 Future Enhancements

- 🔍 Search functionality
- 📊 Advanced mood analytics
- 🔒 Entry encryption
- ☁️ Cloud sync
- 📸 Photo attachments
- 🔔 Daily reminders
- 📤 Export functionality

## 🤝 Contributing

1. Fork the project
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 💙 Acknowledgments

- Expo team for the excellent development platform
- React Native community for the amazing ecosystem
- Contributors and testers