const db = require("../config/db");

exports.getConstructionReport = async (req, res) => {
  try {
    const { fromDate, toDate } = req.query;

    // Validation
    if (!fromDate || !toDate) {
      return res.status(400).json({
        success: false,
        message: "From Date and To Date are required.",
      });
    }

    // const [rows] = await db.query(`SELECT * FROM construction_entry WHERE date BETWEEN ? AND ? ORDER BY date DESC`, [fromDate, toDate]);
    const [rows] = await db.query(`SELECT id, DATE_FORMAT(date, '%Y-%m-%d') AS date, full_name, phone_number, city, property_type, property_area, possession, when_want_to_start, comment_1, comment_2 FROM construction_entry WHERE date BETWEEN ? AND ? ORDER BY date DESC`,[fromDate, toDate]);
    res.status(200).json({
      success: true,
      totalRecords: rows.length,
      data: rows,
    });
  } catch (error) {
    console.log("Report Error:", error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

exports.updateConstructionLead = async (req, res) => {
  try {
    const { id } = req.params;

    const {date, when_want_to_start, full_name, phone_number, city, property_type, property_area, possession, comment_1, comment_2,} = req.body;

    await db.query(`UPDATE construction_entry SET date=?, when_want_to_start=?, full_name=?, phone_number=?, city=?, property_type=?, property_area=?, possession=?, comment_1=?, comment_2=? WHERE id=?`,[date, when_want_to_start, full_name, phone_number, city, property_type, property_area,possession, comment_1, comment_2, id,]);

    res.json({
      success: true,
      message: "Lead Updated Successfully",
    });
  } catch (err) {
    console.log(err);

    res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};

exports.deleteConstructionLead = async (req, res) => {
  try {
    const { id } = req.params;

    const [result] = await db.query(
      "DELETE FROM construction_entry WHERE id = ?",
      [id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: "Record not found",
      });
    }

    res.json({
      success: true,
      message: "Record deleted successfully",
    });
  } catch (err) {
    console.log(err);

    res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};