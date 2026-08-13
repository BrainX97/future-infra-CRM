const db = require("../config/db");

// Returns follow-ups that are due today or overdue, plus a small window of
// "coming up soon" ones, joined with the lead's basic info for the bell dropdown.
exports.getPendingFollowUps = async (req, res) => {
  try {
    const sql = `SELECT f.id AS follow_up_id, DATE_FORMAT(f.follow_up_date, '%Y-%m-%d') AS follow_up_date, l.id AS lead_id, l.full_name, l.phone_number, l.city, CASE WHEN f.follow_up_date < CURDATE() THEN 1 ELSE 0 END AS is_overdue FROM follow_ups f JOIN construction_entry l ON l.id = f.lead_id WHERE f.status = 'pending' AND f.follow_up_date = DATE_ADD(CURDATE(), INTERVAL 3 DAY)ORDER BY f.follow_up_date ASC`;//follow_up_date = CURDATE()
    const [rows] = await db.query(sql);

    const dueCount = rows.filter(
      (r) => r.follow_up_date <= new Date().toISOString().split("T")[0]
    ).length;

    res.status(200).json({
      success: true,
      dueCount, // due today or overdue — this drives the bell badge number
      data: rows,
    });
  } catch (error) {
    console.error("Follow-up fetch error:", error);
    res.status(500).json({ success: false, message: "Server Error" });
  }
};

exports.markFollowUpDone = async (req, res) => {
  try {
    const { id } = req.params;
    const [result] = await db.query(
      `UPDATE follow_ups SET status = 'done' WHERE id = ?`,
      [id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: "Follow-up not found" });
    }

    res.status(200).json({ success: true, message: "Follow-up marked as done" });
  } catch (error) {
    console.error("Follow-up update error:", error);
    res.status(500).json({ success: false, message: "Server Error" });
  }
};

exports.getFollowUpReport = async (req, res) => {
  try {
    const { fromDate, toDate, status } = req.query;

    if (!fromDate || !toDate) {
      return res.status(400).json({
        success: false,
        message: "From Date and To Date are required.",
      });
    }

    // status can be "pending", "done", or omitted/"all" for both
    const statusFilter =
      status === "pending" || status === "done" ? "AND f.status = ?" : "";
    const params = [fromDate, toDate];
    if (statusFilter) params.push(status);

    const sql = `
      SELECT
        f.id AS follow_up_id,
        DATE_FORMAT(f.follow_up_date, '%Y-%m-%d') AS follow_up_date,
        f.status,
        l.id AS lead_id,
        l.full_name,
        l.phone_number,
        l.city,
        l.property_type,
        CASE WHEN f.follow_up_date < CURDATE() AND f.status = 'pending' THEN 1 ELSE 0 END AS is_overdue
      FROM follow_ups f
      JOIN construction_entry l ON l.id = f.lead_id
      WHERE f.follow_up_date BETWEEN ? AND ?
      ${statusFilter}
      ORDER BY f.follow_up_date DESC
    `;
    const [rows] = await db.query(sql, params);

    res.status(200).json({
      success: true,
      totalRecords: rows.length,
      data: rows,
    });
  } catch (error) {
    console.error("Follow-up report error:", error);
    res.status(500).json({ success: false, message: "Server Error" });
  }
};

// Internal helper (not a route) — called from constructionController when a
// lead is saved/updated with a follow_up_date. Keeps at most one PENDING
// follow-up per lead: updates it if one exists, otherwise creates one.
exports.upsertFollowUpForLead = async (leadId, followUpDate) => {
  if (!followUpDate) return;

  const [existing] = await db.query(
    `SELECT id FROM follow_ups WHERE lead_id = ? AND status = 'pending' LIMIT 1`,
    [leadId]
  );

  if (existing.length > 0) {
    await db.query(
      `UPDATE follow_ups SET follow_up_date = ? WHERE id = ?`,
      [followUpDate, existing[0].id]
    );
  } else {
    await db.query(
      `INSERT INTO follow_ups (lead_id, follow_up_date, status) VALUES (?, ?, 'pending')`,
      [leadId, followUpDate]
    );
  }
};
