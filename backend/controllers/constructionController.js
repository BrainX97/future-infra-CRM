const db = require("../config/db");
const { upsertFollowUpForLead } = require("./followUpController");

// ---------- SAVE (INSERT ONLY - used by POST /save for new leads) ----------
exports.saveConstruction = async (req, res) => {
  try {
    const {date, when_want_to_start, full_name, phone_number, city, property_type, property_area, possession, comment_1, comment_2, follow_up_date,} = req.body;

    const sql = `INSERT INTO construction_entry(date, when_want_to_start, full_name, phone_number, city, property_type, property_area, possession, comment_1, comment_2) VALUES (?,?,?,?,?,?,?,?,?,?)`;
    const [result] = await db.query(sql, [date, when_want_to_start, full_name, phone_number, city, property_type, property_area, possession, comment_1, comment_2]);

    await upsertFollowUpForLead(result.insertId, follow_up_date);

    res.status(201).json({
      success: true,
      message: "Data Saved Successfully",
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};

// ---------- UPDATE (used by PUT /update/:id for editing existing leads) ----------
exports.updateConstructionLead = async (req, res) => {
  try {
    const { id } = req.params;
    const {date, when_want_to_start, full_name, phone_number, city, property_type, property_area, possession, comment_1, comment_2, follow_up_date,} = req.body;

    await db.query(
      `UPDATE construction_entry SET date=?, when_want_to_start=?, full_name=?, phone_number=?, city=?, property_type=?, property_area=?, possession=?, comment_1=?, comment_2=? WHERE id=?`,
      [date, when_want_to_start, full_name, phone_number, city, property_type, property_area, possession, comment_1, comment_2, id]
    );

    await upsertFollowUpForLead(id, follow_up_date);

    res.json({
      success: true,
      message: "Lead Updated Successfully",
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};

// ---------- GET SINGLE LEAD BY ID (used to populate the entry form on edit) ----------
exports.getConstructionById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!/^\d+$/.test(id)) {
      return res.status(404).json({ success: false, message: "Not found" });
    }

    const sql = `SELECT l.id, DATE_FORMAT(l.date, '%Y-%m-%d') AS date, l.when_want_to_start, l.full_name, l.phone_number, l.city, l.property_type, l.property_area, l.possession, l.comment_1, l.comment_2,DATE_FORMAT(f.follow_up_date, '%Y-%m-%d') AS follow_up_date FROM construction_entry l LEFT JOIN follow_ups f ON f.lead_id = l.id AND f.status = 'pending' WHERE l.id = ? LIMIT 1`;
    const [rows] = await db.query(sql, [id]);

    if (!rows || rows.length === 0) {
      return res.status(404).json({ success: false, message: "Record not found" });
    }

    res.status(200).json({ success: true, data: rows[0] });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: "Server Error" });
  }
};

// ---------- REPORT (date-range search) ----------
exports.getConstructionReport = async (req, res) => {
  try {
    const { fromDate, toDate } = req.query;

    if (!fromDate || !toDate) {
      return res.status(400).json({
        success: false,
        message: "From Date and To Date are required.",
      });
    }

    const [rows] = await db.query(`SELECT id, DATE_FORMAT(date, '%Y-%m-%d') AS date, full_name, phone_number, city, property_type, property_area, possession, when_want_to_start, comment_1, comment_2 FROM construction_entry WHERE date BETWEEN ? AND ? ORDER BY date DESC`,[fromDate, toDate]);

    res.status(200).json({
      success: true,
      totalRecords: rows.length,
      data: rows,
    });
  } catch (error) {
    console.error("Report Error:", error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ---------- DELETE ----------
exports.deleteConstructionLead = async (req, res) => {
  try {
    const { id } = req.params;

    const [result] = await db.query("DELETE FROM construction_entry WHERE id = ?", [id]);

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
    console.error(err);
    res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};