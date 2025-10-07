# 🎬 Clap-IN Finance Tracker

## 🌟 Overview

The **Clap-IN Finance Tracker** is a dynamic and secure web application built to help the Clap-IN film-making club manage its finances and member registrations efficiently. This application provides a centralized and mobile-friendly platform for the club's treasurer to track income, expenses, and member payments, while offering a read-only view for all club members.

The project is built on the **MERN stack**, with a focus on a clean, modern, and yellow-themed design that reflects the club's energetic spirit.

## ✨ Key Features

* **Responsive & Mobile-Friendly Design**: The application's interface adapts seamlessly to different screen sizes, providing an optimal user experience on both desktop and mobile devices.
* **Secure Admin Portal**: A private admin login ensures that only the authorized treasurer can access and modify sensitive financial data.
* **Member Registration Tracking**: Members are displayed in dynamically-generated tables, grouped by their batch for easy organization.
* **Financial Dashboard**: The "Club Funds" page features a dashboard with real-time statistics, including total funds collected, spent, withdrawn, and the current balance.
* **Admin-Only Forms**: Forms for adding new members, transactions, and withdrawals are hidden from public view and are only accessible to a logged-in admin.
* **Secure Admin Handover**: The system is designed to allow the current treasurer to securely transfer admin access to a new treasurer without compromising their private credentials.

## 🛠️ Technology Stack

* **Frontend**: EJS (Embedded JavaScript) for templating, HTML, CSS (Custom classes inspired by Tailwind CSS).
* **Backend**: Node.js, Express.js.
* **Database**: MongoDB (via Mongoose ODM).
* **Authentication**: JSON Web Tokens (JWT) and `bcryptjs` for secure password hashing.
* **Tools**: `nodemon` for live server reloads, `dotenv` for environment variables.

## 🚀 Getting Started

Follow these steps to set up and run the project locally.

### Prerequisites

* **Node.js**: Make sure you have Node.js installed on your machine. You can download it from [https://nodejs.org/](https://nodejs.org/).
* **MongoDB Atlas**: You need a free MongoDB Atlas account to host your database. Set up a new cluster and get your connection string.

### Installation

1.  **Clone the Repository:**
    ```bash
    git clone [https://github.com/YOUR_USERNAME/YOUR_REPOSITORY_NAME.git](https://github.com/YOUR_USERNAME/YOUR_REPOSITORY_NAME.git)
    cd YOUR_REPOSITORY_NAME
    ```

2.  **Install Dependencies:**
    ```bash
    npm install
    ```

3.  **Create a `.env` file:**
    In the root of your project directory, create a `.env` file and add the following environment variables:
    ```
    PORT=5000
    MONGO_URI="YOUR_MONGODB_ATLAS_CONNECTION_STRING"
    JWT_SECRET="YOUR_OWN_JWT_SECRET_KEY"
    ```
    * Replace `"YOUR_MONGODB_ATLAS_CONNECTION_STRING"` with your actual connection string from MongoDB Atlas.
    * Replace `"YOUR_OWN_JWT_SECRET_KEY"` with a long, random string.

4.  **Connect to MongoDB Atlas:**
    * Go to your MongoDB Atlas dashboard.
    * In the **Network Access** tab, add your current IP address to the whitelist. For development, you can use `0.0.0.0/0` to allow access from anywhere, but this is not recommended for production.

### Running the Application

1.  **Start the Server:**
    ```bash
    node server/index.js
    ```
    You should see a message in the terminal confirming the database connection and that the server is running on port 5000.

2.  **Access the Application:**
    Open your web browser and navigate to:
    ```
    http://localhost:5000
    ```

## 🔐 Admin Setup & Handover

1.  **Create an Admin Account:**
    * Use a tool like **Thunder Client** or **Postman** in VS Code.
    * Send a **`POST`** request to `http://localhost:5000/api/auth/register`.
    * In the request body, use the `JSON` format:
        ```json
        {
          "email": "your_admin_email@example.com",
          "password": "your_secure_password"
        }
        ```
    * Once you get a `201 Created` response, your admin account is set up.

2.  **Admin Login:**
    * Go to `http://localhost:5000/login` and log in with your new admin credentials.
    * After a successful login, you will be redirected to the members page, and all admin-only forms and buttons will be visible.

3.  **Secure Handover:**
    * The application is designed to allow the current admin to securely reset the new treasurer's password without ever seeing their credentials. This feature will be managed through a dedicated admin-only page.

