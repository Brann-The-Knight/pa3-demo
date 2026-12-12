
import { sendTextMessage } from './twilio.js';

import 'dotenv/config';

import express from 'express';
import db from './database.js';


//importing from sensor.js
import {
    insertSensorData,
    getSensorData,
    getSensorStatus
} from './sensor.js';

const app = express();



//where the db connection was. 

db.getConnection()
    .then(connection => {
        console.log("Connected to MySQL database!");
        connection.release();
    })
    .catch(error => {
        console.error("Database connection failed:", error);
    });

app.use(express.json());
app.use(express.static('public'));



//POST route for sending to the database.
app.post("/api/sensor", async (req, res) => {
console.log("POST ROUTE WAS REACHED");

    try {
       
        const { us_value, in_use, light_value, in_room } = req.body;

        
        
        await insertSensorData(
        us_value,
        in_use,
        light_value,
        in_room
        );


        console.log("Sensor data received:", 
            us_value, in_use, light_value, in_room);
        
            if (Number(us_value) > 75) {
            try {
                await sendTextMessage();
                console.log("SMS alert sent: ultrasonic value is too high.");
            } catch (error) {
                console.error("SMS alert failed:", error.message);
            }
            }

        res.json({
            message: "Sensor data has been saved"
        });
    } catch (error) {
        console.error("Database insert has failed:", error);
        res.status(500).json({
            message: "Database error"
        });
    }
});

//POST route for twilio; it will send out 
app.post('/api/send-sms', async (req, res) => {
    try {
        await sendTextMessage();

        return res.status(200).json({
            success: true,
            message: "SMS sent successfully."
        });

    } catch (error) {
        console.error("SMS error:", error.message);

        return res.status(500).json({
            success: false,
            message: "SMS sending failed."
        });
    }
});



//app.get for the values table
app.get("/api/sensor-data", async (req, res) => {
    try {

        const rows = await getSensorData();
        res.json(rows);
       
    } catch (error) {
        console.error("Failed to retrieve sensor data:", error);
        res.status(500).json({
            message: "Failed to retrieve sensor data"
        });
    }
});

//app.get for the true/false table
app.get("/api/sensor-status", async (req, res) => {
    try {
        const rows = await getSensorStatus();
        res.json(rows);

    } catch (error) {
        console.error("Failed to retrieve sensor status:", error);
        res.status(500).json({
            message: "Failed to retrieve sensor status"
        });
    }
});


app.listen(3000, "0.0.0.0", () => {
    console.log("Server running on port 3000");
});
