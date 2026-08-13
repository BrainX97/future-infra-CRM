const db = require("../config/db");
const fs = require("fs");
const csv = require("csv-parser");

exports.uploadConstructionLead = async (req, res) => {
  console.log("========== Upload Controller Called ==========");

  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "No file uploaded",
      });
    }

    // 1. Parse CSV File into memory via Promise
    const results = await new Promise((resolve, reject) => {
      const rows = [];
      fs.createReadStream(req.file.path)
        .pipe(csv())
        .on("data", (row) => rows.push(row))
        .on("end", () => resolve(rows))
        .on("error", (error) => reject(error));
    });

    console.log(`CSV Parsing complete. Total rows found: ${results.length}`);

    const months = {
      January: "01", February: "02", March: "03", April: "04", May: "05", June: "06",
      July: "07", August: "08", September: "09", October: "10", November: "11", December: "12",
      Jan: "01", Feb: "02", Mar: "03", Apr: "04", Jun: "06", Jul: "07", Aug: "08", Sep: "09", Oct: "10", Nov: "11", Dec: "12",
    };

    let newRecordsCount = 0;
    let duplicateCount = 0;
    
    // Track unique phone numbers processed INSIDE this single file to prevent internal duplicates
    const seenPhoneNumbersInFile = new Set();

    // 2. Loop through and evaluate each record
    for (let i = 0; i < results.length; i++) {
      const row = results[i];
      const phoneNumber = row.phone_number ? row.phone_number.trim() : null;

      // Skip row processing or log as a duplicate if no phone number exists
      if (!phoneNumber) {
        console.log(`[Row ${i + 1}] Skipped: Missing phone number.`);
        duplicateCount++;
        continue;
      }

      // Check A: Is it a duplicate within the CSV itself?
      if (seenPhoneNumbersInFile.has(phoneNumber)) {
        console.log(`[Row ${i + 1}] Duplicate skipped (Found earlier in CSV): ${phoneNumber}`);
        duplicateCount++;
        continue;
      }
      seenPhoneNumbersInFile.add(phoneNumber);

      // Check B: Does this phone number already exist in the MySQL database?
      const [existingLeads] = await db.query(
        "SELECT id FROM construction_entry WHERE phone_number = ? LIMIT 1",
        [phoneNumber]
      );

      if (existingLeads && existingLeads.length > 0) {
        console.log(`[Row ${i + 1}] Duplicate skipped (Already exists in Database): ${phoneNumber}`);
        duplicateCount++;
        continue; // Skip the insert statement and move to the next row
      }

      // Date Formatting Engine
      let formattedDate = null;
      if (row.date) {
        const value = row.date.trim();
        const [day, month] = value.split(" ");
        if (day && month && months[month]) {
          formattedDate = `2026-${months[month]}-${day.padStart(2, "0")}`;
        }
      }

      console.log(`[Row ${i + 1}/${results.length}] Inserting New Lead: ${row.full_name || 'Unknown'}`);

      // Executing safe standard INSERT
      await db.query(
        `INSERT INTO construction_entry 
        (date, when_want_to_start, full_name, phone_number, city, property_type, property_area, possession, comment_1, comment_2) 
        VALUES (?,?,?,?,?,?,?,?,?,?)`,
        [
          formattedDate,
          row.when_want_to_start || null,
          row.full_name || null,
          phoneNumber,
          row.city || null,
          row.property_type || null,
          row.property_area || null,
          row.possession || null,
          row.comment_1 || null,
          row.comment_2 || null,
        ]
      );

      newRecordsCount++;
    }

    // 3. Clean up the physical temporary file
    if (fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }

    // 4. Return summary report back to React client
    return res.status(200).json({
      success: true,
      message: `${newRecordsCount} new records saved successfully. (${duplicateCount} duplicates skipped)`,
    });

  } catch (error) {
    console.error("❌ BACKEND CONTROLLER CRASHED:");
    console.error(error);

    if (req.file && req.file.path && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }

    return res.status(500).json({
      success: false,
      message: error.message || "Internal Database Processing Error.",
    });
  }
};