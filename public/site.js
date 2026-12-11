// const websiteTraffic = {
//     labels: ["Monday", "Tuesday", "Wednesday",
//              "Thursday", "Friday", "Saturday",
//              "Sunday"],
//     datasets: [{
//         label: "Ultrasonic Sensor Value Readings",
//         data: [120, 190, 175, 220, 280, 310, 260],
//         borderColor: "rgb(224, 100, 240)",
//         backgroundColor: "rgba(192, 75, 143, 0.2)",
//         borderWidth: 3,
//         tension: 0.1
//     }, 
//     {
//         label: "Photoresistor Value Readings",
//         data: [90, 60, 125, 150, 175, 200, 400],
//         borderColor:"rgb(100, 196, 240)",
//         backgroundColor:"rgba(70, 175, 175, 0.2)",
//         borderWidth: 2.5,
//         tension: 0.2
//     }]
// };

// const sensorChart = new Chart(
//     document.getElementById("sensorChart"),
//     {
//         type: "line",
//         data: websiteTraffic,
//         options: {
//             responsive: true,
//             maintainAspectRatio: false,
//             scales: {
//                 y: {
//                     beginAtZero: true
//                 }
//             }
//         }
//     }, 
// );

async function getSensorData() {
    const response = await fetch("api/sensor-data");

    if (!response.ok) {
        throw new Error("Unable to load sensor data");
    }

    return await response.json();
}



let sensorChart;

async function createChart() {
    const readings = await getSensorData();

    const labels = readings.map(
        row => new Date(row.recorded_at).toLocaleString()
    );

    const temperatures = readings.map(
        row => row.temperature
    );

    sensorChart = new Chart(
        document.getElementById("sensorChart"),
        {
            type: "line",
            data: {
                labels: labels,
                datasets: [{
                    label: "Temperature",
                    data: temperatures,
                    borderColor: "blue"
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false
            }
        }
    );
}

createChart().catch(console.error);