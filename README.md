# Quick Expense Log

A simple front-end React Native (Expo + TypeScript) expense tracker with local device storage.

## Features
- **Quick logging:** Enter an amount (or tap `+₹50` / `+₹100` / `+₹200` / `+₹500` / `+₹1000`), optional note, and category.
- **Custom categories:** Create your own preferred categories with custom name, emoji, and color directly from the log modal.
- **Edit & remove:** Tap any expense to edit it, or tap **Remove** to delete it.
- **Summary card:** View total spend, entry count, average spend, and a category breakdown bar.
- **Filters:** Switch between **Today**, **7 Days**, and **All**, plus category filter chips.
- **Local persistence:** Automatically saves entries on-device using `@react-native-async-storage/async-storage`.

## Run Locally
```bash
cd "C:\Users\LOQ\OneDrive\Desktop\mini project\quick-expense-log"
npm start
```

> Note: On Windows PowerShell, if `npm` scripts are restricted by execution policy, use `npm.cmd start` (or `npx.cmd expo start`).
