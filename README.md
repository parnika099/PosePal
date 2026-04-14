# PosePal


## 📌 Overview
PosePal is a mobile application designed to assist users in performing yoga poses correctly using AI-based pose detection. By analyzing user movements, the app provides real-time feedback on pose accuracy, helping users improve their posture and alignment.

## 🚀 Features
- 📷 **Real-time Pose Detection**: Uses AI to detect body posture and assess accuracy.
- 🧘 **Yoga Pose Guidance**: Provides step-by-step instructions for performing yoga poses correctly.
- 📊 **Performance Analysis**: Offers feedback and suggestions for improvement.
- 📱 **User-Friendly Interface**: Designed for seamless user experience on mobile devices.
- 🎯 **Gamification & Progress Tracking**: Motivates users to improve with progress tracking and achievements.

## 🏗️ Tech Stack
- **Frontend**: React Native (for cross-platform mobile development)
- **Backend**: FastAPI (for handling pose detection requests and data processing)
- **Machine Learning**: Mediapipe & TensorFlow.js (for real-time pose estimation)
- **Database**: Firebase (for storing user progress and analytics)
- **Cloud Services**: AWS/GCP (for model deployment and scalability)


## 🛠 Installation & Setup
1. Clone the repository:
   ```bash
   git clone https://github.com/TanayPawar/posepal.git
   cd posepal
   ```
2. Install dependencies:
   ```bash
   npm install  # for frontend
   pip install -r backend/requirements.txt  # for backend
   ```
3. Run the backend:
   ```bash
   cd backend
   uvicorn main:app --reload
   ```
4. Run the frontend:
   ```bash
   npm start  # or expo start if using Expo
   ```
5. Open the app on your mobile device using an emulator or Expo.

## 📌 Usage
- Open the app and grant necessary camera permissions.
- Select a yoga pose from the list.
- Follow on-screen instructions to perform the pose.
- Get real-time feedback and improvement suggestions.

## 📢 Contact
- **Author**: [Tanay Pawar](https://github.com/TanayPawar)
- **Project Repo**: [GitHub](https://github.com/TanayPawar/posepal)

