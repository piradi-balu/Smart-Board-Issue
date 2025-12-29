# Smart Issue Board

A full-stack React + Firebase web application for managing issues with smart duplicate detection.
Fullfills all internship assignments requirements.

## 🚀 Technologies Used
- **Frontend:** React (Vite), Tailwind CSS
- **Backend:** Firebase Firestore (Database), Firebase Auth (Authentication)
- **Utilities:** `string-similarity` (Fuzzy matching), `lucide-react` (Icons)

## ✨ Features
1. **Authentication**
   - Email/Password Sign Up & Login
   - Protected Routes (Dashboard, Issue Board inaccessible without login)
   - Real-time user session management

2. **Smart Issue Creation**
   - **Fuzzy Matching:** Before creation, issue titles are compared against existing issues.
   - **Duplicate Warning:** If a similar issue exists (similarity > 0.4), a warning is displayed.

3. **Issue Management**
   - Filter by Status (Open, In Progress, Done)
   - Filter by Priority (Low, Medium, High)
   - Real-time updates via Firestore listeners
   - **Status Rules:** Issues cannot be moved directly from 'Open' to 'Done'.

4. **Responsive UI**
   - Fully responsive design using Tailwind CSS
   - Modern, clean aesthetic
   - Dashboard with quick stats

## 🛠️ Setup & Installation

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Firebase Configuration**
   - Create a project at [Firebase Console](https://console.firebase.google.com/)
   - Enable **Authentication** (Email/Password provider)
   - Enable **Firestore Database** (Start in Test Mode for development or set appropriate rules)
   - Copy your config keys into a `.env` file (use `.env.example` as a reference):
     ```
     VITE_FIREBASE_API_KEY=...
     VITE_FIREBASE_AUTH_DOMAIN=...
     ...
     ```

3. **Run Locally**
   ```bash
   npm run dev
   ```

4. **Build & Deploy**
   - The project is ready for Vercel.
   - Simply connect your repository to Vercel.
   - **Important:** Add all `.env` variables to Vercel's Environment Variables settings.

## 📂 Firestore Data Structure

**Collection:** `issues`
| Field | Type | Description |
|-------|------|-------------|
| title | String | Issue Title |
| description | String | Details |
| priority | String | Low, Medium, High |
| status | String | Open, In Progress, Done |
| assignedTo | String | Email address |
| createdBy | String | Email address |
| createdTime | Timestamp | Server timestamp |

## 🧠 Smart Logic Explained
- **Similarity Check:** Uses Dice's Coefficient (via `string-similarity`) to calculate similarity between the new title and all existing titles in the database.
- **Rule Enforcement:** Frontend logic prevents state transition from `Open` directly to `Done` to ensure proper workflow.

## 🔮 Future Improvements
- [ ] Add Comments sub-collection on issues
- [ ] User profile management (avatar, name)
- [ ] Drag and drop Kanban board view
- [ ] Email notifications via Firebase Cloud Functions
