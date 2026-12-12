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

async function getSensorStatus() {
    const response = await fetch("/api/sensor-status");

    if (!response.ok) {
        throw new Error("Unable to load sensor status");
    }

    return await response.json();
}
async function getSensorData() {
    const response = await fetch("/api/sensor-data");

    if (!response.ok) {
        throw new Error("Unable to load sensor data");
    }

    return await response.json();
}


let sensorChart;
let statusChart;
const LIGHT_ON_THRESHOLD = 23;

async function createChart() {
    const readings = await getSensorData();
    const statuses = await getSensorStatus();

    const labels = readings.map(
        // row => new Date(row.recorded_at).toLocaleString()
        // row => new Date(row.local_time).toLocaleString()
        // row => row.local_time
        row => String(row.local_time)
        .replace("T", " ")
        .replace("Z", "")
        .replace(".000", "")
    );
    const statusLabels = statuses.map(
    // row => new Date(row.recorded_at).toLocaleString()
    // row => new Date(row.local_time).toLocaleString()
    // row => row.local_time
        row => String(row.local_time)
        .replace("T", " ")
        .replace("Z", "")
        .replace(".000", "")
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
                    label: "Ultrasonic Sensor [cm]",
                    data: usValues,
                    borderColor: "blue",
                    //backgroundColor: "#b0a8fc;",
                    showLine: false,
                     pointRadius: 2
                },
                {
                    label: "Photoresistor",
                    data: readings.map(row => row.light_value),
                    borderColor: "orange",
                    //backgroundColor: "#fdc29b;",
                    showLine: false,
                    pointRadius: 2
                },
                //Ultrasonic out of sight line
                {
                    label: "US Over Line",
                    data: labels.map(() => 60),
                    borderColor: "red",
                    borderWidth: 2,
                    borderDash: [6, 6],
                    pointRadius: 0,
                    showLine: true,
                    fill: false,
                    hidden: true
                },
                {
                    label: "Light Under Line",
                    data: labels.map(() => LIGHT_ON_THRESHOLD),
                    borderColor: "#7e0097;",
                    borderWidth: 2,
                    borderDash: [6, 6],
                    pointRadius: 0,
                    showLine: true,
                    fill: false,
                    hidden: true
                }
            ]
            },
            options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                x: {
                    title: {
                        display: true,
                        text: "Local time"
                    }
                },
                y: {
                    title: {
                        display: true,
                        text: "Sensor Reading"
                    }
                }
            }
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
    //Warning lines
    document.getElementById("toggleUsOverButton").addEventListener("click", function () {
    sensorChart.setDatasetVisibility(
        2,
        !sensorChart.isDatasetVisible(2)
    );
    sensorChart.update();
    });

    document.getElementById("toggleLightUnderButton").addEventListener("click", function () {
    sensorChart.setDatasetVisibility(
        3,
        !sensorChart.isDatasetVisible(3)
    );
    sensorChart.update();
    });



    //Take 2 for the bool buttons
    document.getElementById("toggleusBoolButton").addEventListener("click", function () {
    statusChart.setDatasetVisibility(
        0,
        !statusChart.isDatasetVisible(0)
    );
    statusChart.update();
    });

    document.getElementById("toggleLightBoolButton").addEventListener("click", function () {
        statusChart.setDatasetVisibility(
            1,
            !statusChart.isDatasetVisible(1)
        );
        statusChart.update();
    });
    //---------------

    //---------------

    statusChart = new Chart(
        document.getElementById("statusChart"),
        {
            type: "bar",
            data: {
                labels: statusLabels,
                datasets: [
                    {
                        label: "Area In Use?",
                        data: statuses.map(row => row.in_use),
                        backgroundColor: "blue"
                    },
                    {
                        label: "Are Lights On?",
                        data: statuses.map(row => row.in_room),
                        backgroundColor: "orange"
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    x: {
                        title: {
                            display: true,
                            text: "Local Time"
                        }
                    },
                    y: {
                        beginAtZero: true,
                        min: 0,
                        max: 1,
                        ticks: {
                            stepSize: 1
                        },
                        title: {
                            display: true,
                            text: "Status (0 = No, 1 = Yes)"
                        }
                    }
                }
             }
        }
    );
}


//OG chart line
//createChart().catch(console.error);

//should update my charts with new data
async function updateCharts() {
    try {
        const readings = await getSensorData();
        const statuses = await getSensorStatus();

        const labels = readings.map(
            // row => new Date(row.recorded_at).toLocaleString()
            // row => new Date(row.local_time).toLocaleString()
            //row => row.local_time
            row => String(row.local_time)
            .replace("T", " ")
            .replace("Z", "")
            .replace(".000", "")
        );

        const statusLabels = statuses.map(
            // row => new Date(row.recorded_at).toLocaleString()
            // row => new Date(row.local_time).toLocaleString()
            //row => row.local_time
            row => String(row.local_time)
            .replace("T", " ")
            .replace("Z", "")
            .replace(".000", "")
        );

        // Update the sensor dot chart
        sensorChart.data.labels = labels;

        sensorChart.data.datasets[0].data =
            readings.map(row => row.us_value);

        sensorChart.data.datasets[1].data =
            readings.map(row => row.light_value);
        
        sensorChart.data.datasets[2].data =
            labels.map(() => 60);

        sensorChart.data.datasets[3].data =
            labels.map(() => LIGHT_ON_THRESHOLD);

        sensorChart.update();

        // Update the Boolean chart
        statusChart.data.labels = statusLabels;

        statusChart.data.datasets[0].data =
            statuses.map(row => row.in_use);

        statusChart.data.datasets[1].data =
            statuses.map(row => row.in_room);

        statusChart.update();

    } catch (error) {
        console.error("Chart update failed:", error);
    }
}

//should set the chart to dynamically update
createChart()
    .then(() => {
        setInterval(updateCharts, 5000);
    })
    .catch(console.error);