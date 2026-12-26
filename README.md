
# TripSync – Collaborative Trip Planning Application

TripSync is a MERN stack web application that helps users plan and manage trips collaboratively with friends and travel groups. Users can create trips, invite participants, organize itineraries, track shared expenses and preserve travel memories through a shared photo gallery.

## Features

### 1. User Authentication
- User registration and login.
- Password hashing for secure storage.
- Token-based authentication.

### 2. Trip Management
- Create and manage multiple trips.
- Join trips using unique invite codes.
- Add and manage trip participants.
- Track ongoing and completed trips.
- Access completed trips and their details.

### 3. Itinerary Management
- Organize activities and plans for a trip.
- Add and manage itinerary entries.
- View saved itinerary details.

### 4. Shared Expense Management
- Record trip expenses.
- Track who paid for each expense.
- Split expenses among trip participants.
- View expense balances.

### 5. Trip Memories
- Upload and share trip photos.
- Add captions, locations and dates.
- Like shared photos.
- Delete uploaded memories.
- Access trip memories even after trip completion.

### 6. Dashboard
- View trips in one place.
- Separate ongoing and completed trips.
- Dedicated My Trips, Trip Memories and Settings sections.

## Technologies Used

### Frontend
- React.js
- Vite
- Axios
- CSS
- Lucide React
- React Hot Toast

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose
- JSON Web Tokens (JWT)
- bcryptjs
- Multer
- Cloudinary

## Application Architecture

TripSync follows a client-server architecture.

1. **Frontend:** React provides the user interface and handles user interactions.
2. **Backend:** Express.js and Node.js handle API requests, authentication and application logic.
3. **Database:** MongoDB stores user accounts, trips, participants, itineraries, expenses and memory metadata.
4. **Image Storage:** Cloudinary stores uploaded trip photos, while MongoDB stores their associated information.

### Project Structure

```text
TripSync/
│
├── client/
│   ├── src/
│   │   ├── components/
│   │   ├── App.jsx
│   │   ├── Dashboard.jsx
│   │   ├── TripDetails.jsx
│   │   ├── Memories.jsx
│   │   └── ...
│   ├── package.json
│   └── index.html
│
├── server/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── server.js
│   └── package.json
│
├── README.md
└── .gitignore
```

## Installation and Execution

### Prerequisites
- Node.js and npm
- MongoDB database
- Cloudinary account for image uploads

### 1. Clone the Repository

```bash
git clone https://github.com/athresh1204/TripSync.git
cd TripSync
```

### 2. Backend Setup

```bash
cd server
npm install
```

Create a `.env` file inside the server folder:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret
```

Start the backend:

```bash
npm run dev
```

### 3. Frontend Setup

Open another terminal:

```bash
cd client
npm install
npm run dev
```

Open the local URL displayed by Vite in your browser.

## Testing

The following application workflows were manually tested:

- User registration and login.
- Creating a trip.
- Joining a trip using an invite code.
- Managing trip participants.
- Adding itinerary activities and verifying persistence.
- Recording expenses and checking balances.
- Completing trips and accessing trip history.
- Uploading, viewing, liking and deleting trip photos.
- Accessing trip memories through the dedicated gallery.
- Testing collaboration using a second user account.
- Verifying frontend production build.

## Code0 Usage Documentation

The Code0 VS Code extension was used as part of the development process.


**1. Project Structure and Workspace Analysis**

Code0 was used to inspect the TripSync project workspace and understand its existing structure. It examined the frontend and backend folders, reviewed the available project files and dependencies, and helped identify how the application was organized. The workspace information and file structure were independently checked in VS Code. This helped establish a clear understanding of the existing project before making further changes.

**2. Backend Code and Dependency Review**

Code0 was used to read and inspect the existing backend files and dependencies. This helped understand the server-side organization and the components already available in the application. The backend files and package dependencies were independently reviewed to confirm the existing setup. This provided a clearer picture of the backend implementation and its current state.

**3. Git Changes and Repository Inspection**

Code0 was used to inspect the Git repository, including the current branch and staged or unstaged changes. The repository status was independently checked to understand which files had been modified and whether any changes were staged. This helped review the development progress and maintain awareness of the files being tracked.

**4. Authentication Workflow Planning**

Code0 was used to prepare a structured implementation plan for the authentication workflow. It generated a plan containing five tasks covering the User model, authentication controller, authentication routes, authentication middleware, and server integration. The proposed plan was reviewed and approved before proceeding. This provided a step-by-step approach for organizing the authentication implementation.

**5. User Model Task Initialization**

After approving the authentication plan, the User model task was started through Code0. This was the first task in the planned authentication workflow. The task progress was reviewed, and the remaining authentication tasks were identified. This helped establish the next steps for authentication development. No completed authentication implementation was attributed to Code0 at this stage.


## Screenshots and Demonstration

Application screenshots will be added here.

- Dashboard: ![alt text](image.png)
- Trip Details:![alt text](image-1.png)
- Expense Management:![alt text](image-2.png)
- Trip Memories:![alt text](image-3.png)

## Known Limitations

- The application requires an active backend and database connection.
- Trip photo uploads depend on Cloudinary configuration.
- The application currently runs locally and requires deployment for public access.

## Future Enhancements

- Interactive maps and route planning.
- Accommodation discovery and booking integration.
- Improved expense settlement options.
- Notifications for trip updates and invitations.

## Author

Developed as part of a MERN Stack Technical Assessment.

**Project:** TripSync  
**Stack:** MongoDB, Express.js, React.js and Node.js
