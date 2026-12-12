import db from './database.js';

//database queries
export async function insertSensorData(
    us_value, in_use, light_value, in_room
) {
    await db.execute(
        `INSERT INTO usage_sensor
         (us_value, in_use, light_value, in_room)
         VALUES (?, ?, ?, ?)`,
        [us_value, in_use, light_value, in_room]
    );
}

export async function getSensorData() {
    const [rows] = await db.execute(
        `SELECT us_value, light_value,
         CONVERT_TZ(recorded_at, 'UTC', 'America/Boise') AS local_time
         FROM usage_sensor
         ORDER BY id DESC`
    );

    return rows.reverse();
}

export async function getSensorStatus() {
    const [rows] = await db.execute(
        `SELECT in_use, in_room,
         CONVERT_TZ(recorded_at, 'UTC', 'America/Boise') AS local_time
         FROM usage_sensor
         ORDER BY id DESC`
    );

    return rows.reverse();
}