require("dotenv").config();

const connectDB = require("../config/db");
const User = require("../models/User");
const bcrypt = require("bcrypt");

const createAdmin = async () => {
    try {
        // Connect to MongoDB
        await connectDB();

        const adminEmail = "admin@cloudcart.com";
        const adminPassword = "Admin@123456";

        // Check if admin already exists
        const existingAdmin = await User.findOne({
            email: adminEmail
        });

        if (existingAdmin) {
            console.log("Admin account already exists!");
            return;
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(adminPassword, 10);

        // Create admin account
        const admin = await User.create({
            name: "CloudCart Admin",
            email: adminEmail,
            password: hashedPassword,
            role: "admin"
        });

        console.log("Admin created successfully!");
        console.log("Admin Email:", admin.email);
        console.log("Admin Role:", admin.role);

    } catch (error) {
        console.error("Admin creation failed:", error.message);
    } finally {
        const mongoose = require("mongoose");
        await mongoose.connection.close();
    }
};

createAdmin();