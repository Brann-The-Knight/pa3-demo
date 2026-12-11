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

    const usValues = readings.map(
        row => row.us_value
        //row => row.light_value
    );

    sensorChart = new Chart(
        document.getElementById("sensorChart"),
        {
            type: "line",
            data: {
                labels: labels,
                datasets: [{
                    label: "Ultrasonic Sensor",
                    data: usValues,
                    borderColor: "blue",
                    showLine: false,
                     pointRadius: 2
                },
                {
                    label: "Photoresistor",
                    data: readings.map(row => row.light_value),
                    borderColor: "orange",
                    //backgroundColor: "orange",
                    showLine: false,
                    pointRadius: 2
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false
            }
        }
    );

    //Adding buttons
    document.getElementById("toggleUsButton").addEventListener("click", function () {
    sensorChart.setDatasetVisibility(
        0,
        !sensorChart.isDatasetVisible(0)
    );
    sensorChart.update();
    });

    document.getElementById("toggleLightButton").addEventListener("click", function () {
        sensorChart.setDatasetVisibility(
            1,
            !sensorChart.isDatasetVisible(1)
        );
        sensorChart.update();
    });
    //---------------

    statusChart = new Chart(
        document.getElementById("statusChart"),
        {
            type: "bar",
            data: {
                labels: labels,
                datasets: [
                    {
                        label: "In Use",
                        data: readings.map(row => row.in_use),
                        backgroundColor: "blue"
                    },
                    {
                        label: "In Room",
                        data: readings.map(row => row.in_room),
                        backgroundColor: "yellow"
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: {
                        beginAtZero: true,
                        min: 0,
                        max: 1,
                        ticks: {
                            stepSize: 1
                        }
                    }
                }
            }
        }
    );
}

createChart().catch(console.error);