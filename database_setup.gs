
/**
 * Google Apps Script Setup for "Phản ứng" App
 * Hướng dẫn: Mở Google Sheet -> Extensions -> Apps Script -> Dán mã này và nhấn Run hàm setupDatabase.
 */

function setupDatabase() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  
  // Định nghĩa cấu trúc các bảng (Tabs)
  const tables = [
    {
      name: "Users",
      headers: ["Email", "Tên học sinh", "Ngày đăng ký", "Chuỗi đăng nhập", "Tổng huy chương", "Thời gian TB (Speed)"],
      seed: [["student.sample@gmail.com", "Học sinh mẫu", new Date(), 1, 0, 0]]
    },
    {
      name: "LoginLogs",
      headers: ["Email", "Thời điểm đăng nhập", "Thiết bị"],
      seed: [["student.sample@gmail.com", new Date(), "Web Browser"]]
    },
    {
      name: "GameSpeed",
      headers: ["Email", "Thời điểm", "Chất hóa học", "Thời gian làm (s)", "Kết quả", "Chuỗi hiện tại"],
      seed: [["student.sample@gmail.com", new Date(), "KMnO4", 4.5, "Đúng", 1]]
    },
    {
      name: "GameIdentification",
      headers: ["Email", "Thời điểm", "Phản ứng", "Kết quả (Hoàn hảo)", "Số lỗi"],
      seed: [["student.sample@gmail.com", new Date(), "Zn + HCl -> ZnCl2 + H2", "Có", 0]]
    },
    {
      name: "GameBalancing",
      headers: ["Email", "Thời điểm", "Phản ứng", "Kết quả", "Sai ở bước nào", "Số lần thử lại"],
      seed: [["student.sample@gmail.com", new Date(), "Cu + HNO3 -> ...", "Hoàn thành", "Không", 0]]
    },
    {
      name: "Achievements",
      headers: ["Email", "Mã huy chương", "Tên huy chương", "Ngày đạt được"],
      seed: [["student.sample@gmail.com", "speed_1", "Tia Chớp Đồng 🥉", new Date()]]
    }
  ];

  tables.forEach(table => {
    let sheet = ss.getSheetByName(table.name);
    
    // Nếu sheet chưa tồn tại thì tạo mới
    if (!sheet) {
      sheet = ss.insertSheet(table.name);
      Logger.log("Đã tạo tab: " + table.name);
    }

    // Thiết lập Headers nếu sheet trống
    if (sheet.getLastRow() === 0) {
      sheet.getRange(1, 1, 1, table.headers.length)
           .setValues([table.headers])
           .setBackground("#1d4ed8") // Cobalt Blue
           .setFontColor("white")
           .setFontWeight("bold");
      
      // Seed dữ liệu mẫu
      if (table.seed && table.seed.length > 0) {
        sheet.getRange(2, 1, table.seed.length, table.seed[0].length).setValues(table.seed);
      }
      
      // Cố định hàng đầu tiên
      sheet.setFrozenRows(1);
    } else {
      Logger.log("Tab " + table.name + " đã tồn tại dữ liệu, bỏ qua bước khởi tạo.");
    }
    
    // Tự động căn chỉnh độ rộng cột
    sheet.autoResizeColumns(1, table.headers.length);
  });

  SpreadsheetApp.getUi().alert("✅ Đã thiết lập cơ sở dữ liệu thành công!");
}

/**
 * Hàm hỗ trợ ghi dữ liệu (API sẽ gọi hàm này thông qua google.script.run hoặc Web App)
 */
function appendData(sheetName, rowData) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName(sheetName);
  if (sheet) {
    sheet.appendRow(rowData);
    return true;
  }
  return false;
}
