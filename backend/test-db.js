const db = require("./config/db");

async function connectDB() {
  try {
    const connection = await db.getConnection();
    console.log("✅ MySQL Connected Successfully");
    connection.release();
  } catch (error) {
    console.log(error);
  }
}

connectDB();